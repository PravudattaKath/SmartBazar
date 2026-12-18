from rest_framework.views import APIView
from rest_framework.response import Response
from . import services


class ChatView(APIView):
    def post(self, request):
        message = (request.data.get("message") or "").strip()
        if not message:
            return Response({"success": False, "message": "Message cannot be empty."}, status=400)
        result = services.get_reply(message)
        return Response({"success": True, **result})
