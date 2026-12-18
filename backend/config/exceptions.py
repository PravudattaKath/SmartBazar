from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is not None:
        response.data = {
            "success": False,
            "message": response.data.get("detail", "Something went wrong. Please try again."),
            "errors": response.data,
        }
        return response
    # Unhandled exception -> never leak a stack trace to the client
    return Response(
        {"success": False, "message": "An unexpected error occurred. Please try again later.", "errors": None},
        status=status.HTTP_500_INTERNAL_SERVER_ERROR,
    )
