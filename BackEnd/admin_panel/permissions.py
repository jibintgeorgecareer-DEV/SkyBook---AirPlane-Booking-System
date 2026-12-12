from rest_framework.permissions import BasePermission

# Restricting admin endpoints only for -> user.role = 'ADMIN'

class IsAdminRole(BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and getattr(user, "role", None) == "ADMIN"
        )