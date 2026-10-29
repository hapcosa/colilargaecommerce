"""Modo catálogo (store.json → commerce.mode): sin pago ni stock, solo consulta."""
import copy
import os
from unittest import mock

from django.contrib.auth import get_user_model
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase, override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from category.models import Category
from core.store import validate_store
from core.test_store import TEXTIL
from product.models import Product

User = get_user_model()

CATALOGO = copy.deepcopy(TEXTIL)
CATALOGO['commerce'] = {'mode': 'catalog', 'sizes': ['S', 'M', 'L']}


class CommerceConfigTests(SimpleTestCase):
    def test_defaults_keep_the_shop_behaviour(self):
        self.assertEqual(TEXTIL['commerce']['mode'], 'shop')
        self.assertEqual(TEXTIL['commerce']['sizes'], [])
        self.assertIn('{product}', TEXTIL['commerce']['whatsapp_message'])

    def test_unknown_mode_is_rejected(self):
        data = copy.deepcopy(TEXTIL)
        data['commerce'] = {'mode': 'subasta'}
        with self.assertRaisesMessage(ImproperlyConfigured, 'commerce.mode'):
            validate_store(data)

    def test_sizes_must_be_a_list_of_text(self):
        data = copy.deepcopy(TEXTIL)
        data['commerce'] = {'sizes': 'S,M'}
        with self.assertRaisesMessage(ImproperlyConfigured, 'commerce.sizes'):
            validate_store(data)


class CatalogModeTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='ana@tienda.cl', password='x')
        category = Category.objects.create(name='Chalecos', ProductType='Ropa')
        self.product = Product.objects.create(
            name='Chaleco', product_type='ropa', description='Tejido a mano',
            price=30000, compare_price=0, category=category, photo='', stock=0)

    @override_settings(STORE=TEXTIL)
    def test_shop_mode_hides_products_without_stock(self):
        self.assertFalse(Product.objects.available().exists())
        self.assertTrue(Product.objects.get().sold)

    @override_settings(STORE=CATALOGO)
    def test_catalog_mode_lists_products_without_stock(self):
        self.assertTrue(Product.objects.available().exists())
        self.assertFalse(Product.objects.sold_out().exists())
        self.assertFalse(Product.objects.get().sold)

    @override_settings(STORE=CATALOGO)
    def test_catalog_mode_exposes_commerce_config(self):
        res = self.client.get('/api/store/')
        self.assertEqual(res.data['commerce']['mode'], 'catalog')
        self.assertEqual(res.data['commerce']['sizes'], ['S', 'M', 'L'])

    @override_settings(STORE=CATALOGO)
    def test_catalog_mode_rejects_cart_and_payment(self):
        self.client.force_authenticate(self.user)
        add = self.client.put('/api/cart/add-item', {'product_id': self.product.id}, format='json')
        self.assertEqual(add.status_code, status.HTTP_403_FORBIDDEN)
        replace = self.client.post('/api/cart/replace', {'cart_items': []}, format='json')
        self.assertEqual(replace.status_code, status.HTTP_403_FORBIDDEN)
        pay = self.client.post('/api/payment/make-payment', {}, format='json')
        self.assertEqual(pay.status_code, status.HTTP_403_FORBIDDEN)

    @override_settings(STORE=TEXTIL)
    @mock.patch.dict(os.environ, {'MERCADOPAGO_ACCESS_TOKEN': 'test-token'}, clear=False)
    def test_shop_mode_still_accepts_payment_requests(self):
        self.client.force_authenticate(self.user)
        pay = self.client.post('/api/payment/make-payment', {}, format='json')
        # Pasa el permiso y recién falla por faltar los datos del pedido.
        self.assertEqual(pay.status_code, status.HTTP_400_BAD_REQUEST)
