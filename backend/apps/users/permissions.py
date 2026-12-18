from rest_framework.permissions import BasePermission


class IsAuthenticated(BasePermission):
    def has_permission(self, request, view):
        return request.user is not None


class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        return request.user is not None and getattr(request.user, "is_admin", False)
