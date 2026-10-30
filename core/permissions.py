from rest_framework.permissions import BasePermission

from core.store import is_catalog_mode


class CommerceEnabled(BasePermission):
    """Bloquea carrito y pago cuando la tienda esta en modo catalogo."""

    message = 'Esta tienda no vende en línea: consulta por WhatsApp o Instagram.'

    def has_permission(self, request, view):
        return not is_catalog_mode()
