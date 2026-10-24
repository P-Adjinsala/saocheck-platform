from starlette.types import ASGIApp, Message, Receive, Scope, Send


class BodySizeLimitMiddleware:
    """
    Refuse (413) les requêtes dont le corps dépasse la taille autorisée, avant qu'il ne soit lu en entier.

    Les envois de fichiers ont leur propre limite ; toutes les autres requêtes sont limitées à `default_limit`.
    Vérifie l'en-tête Content-Length et compte aussi les octets réellement reçus.
    """

    def __init__(self, app: ASGIApp, default_limit: int, path_limits: dict[str, int]) -> None:
        self.app = app
        self.default_limit = default_limit
        self.path_limits = path_limits

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        limit = self.path_limits.get(scope["path"].rstrip("/"), self.default_limit)

        for name, value in scope.get("headers", []):
            if name == b"content-length" and value.isdigit() and int(value) > limit:
                await self._reject(send)
                return

        received = 0
        rejected = False

        async def guarded_send(message: Message) -> None:
            # Une fois la réponse 413 envoyée, plus rien d'autre ne part vers le client.
            if not rejected:
                await send(message)

        async def limited_receive() -> Message:
            nonlocal received, rejected
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > limit and not rejected:
                    rejected = True
                    await self._reject(send)
                    raise _BodyTooLarge
            return message

        try:
            await self.app(scope, limited_receive, guarded_send)
        except _BodyTooLarge:
            pass

    @staticmethod
    async def _reject(send: Send) -> None:
        body = '{"detail":"Le contenu envoyé est trop volumineux."}'.encode()
        await send(
            {
                "type": "http.response.start",
                "status": 413,
                "headers": [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())],
            }
        )
        await send({"type": "http.response.body", "body": body})


class _BodyTooLarge(Exception):
    pass
