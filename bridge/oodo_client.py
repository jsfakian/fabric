import itertools
import httpx
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

class OdooClient:
    _ids = itertools.count(1)

    def __init__(self, url: str, db: str, user: str, password: str, timeout_s: float = 20.0):
        self.url = url.rstrip("/")
        self.db = db
        self.user = user
        self.password = password
        self.timeout_s = timeout_s
        self._uid = None

    async def _rpc(self, service: str, method: str, args: list):
        payload = {
            "jsonrpc": "2.0",
            "method": "call",
            "params": {"service": service, "method": method, "args": args},
            "id": next(self._ids),
        }
        async with httpx.AsyncClient(timeout=self.timeout_s) as client:
            r = await client.post(f"{self.url}/jsonrpc", json=payload)
            r.raise_for_status()
            data = r.json()
        if "error" in data:
            raise RuntimeError(str(data["error"]))
        return data.get("result")

    @retry(
        reraise=True,
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=0.5, min=0.5, max=4),
        retry=retry_if_exception_type((httpx.RequestError, httpx.HTTPStatusError)),
    )
    async def authenticate(self) -> int:
        uid = await self._rpc("common", "login", [self.db, self.user, self.password])
        if not uid:
            raise RuntimeError("Odoo auth failed")
        self._uid = int(uid)
        return self._uid

    async def ensure_uid(self) -> int:
        if self._uid is None:
            return await self.authenticate()
        return self._uid

    async def execute_kw(self, model: str, method: str, args=None, kwargs=None):
        uid = await self.ensure_uid()
        args = args or []
        kwargs = kwargs or {}
        return await self._rpc("object", "execute_kw", [self.db, uid, self.password, model, method, args, kwargs])

    async def search_read(self, model: str, domain: list, fields: list[str], limit: int = 50, offset: int = 0, order: str = "id desc"):
        return await self.execute_kw(model, "search_read", args=[domain], kwargs={"fields": fields, "limit": limit, "offset": offset, "order": order})

