from rest_framework.permissions import BasePermission


class IsStafTerautentikasi(BasePermission):
    """Custom permission: hanya pengguna yang login dan berstatus staf."""

    message = "Hanya pengurus (staf) yang dapat mengakses fitur ini."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
