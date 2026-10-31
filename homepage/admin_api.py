"""API de portada para staff (app admin Expo). Montada en /api/admin/.

Todo requiere `IsAdminUser`. Es el "panel" que pidio el dueño para cambiar la
foto de portada desde el celular: subir hasta `HeroImage.MAX_ACTIVAS` fotos
activas, reordenarlas y borrarlas.
"""
from rest_framework import serializers, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAdminUser

from rest_framework.response import Response
from rest_framework.views import APIView

from .models import SITE_TEXT_KEYS, SITE_TEXT_MAX_LENGTH, HeroImage, SiteText


class ActivaPorDefectoField(serializers.BooleanField):
    """`BooleanField` que, si no viene en el formulario, cae en su `default`.

    DRF trata un booleano ausente en multipart como `False` (regla de los
    checkboxes HTML, que no se envian cuando estan desmarcados). La app sube las
    fotos con multipart y no manda el campo, asi que cada foto nueva nacia
    desactivada y la portada no cambiaba nunca.
    """
    default_empty_html = serializers.empty


class AdminHeroImageSerializer(serializers.ModelSerializer):
    is_active = ActivaPorDefectoField(required=False, default=True)

    class Meta:
        model = HeroImage
        fields = [
            'id', 'image', 'alt_text', 'caption',
            'position', 'is_active', 'date_created',
        ]
        read_only_fields = ['date_created']

    def validate(self, attrs):
        """Traduce el limite del modelo a un 400 con mensaje, no a un 500.

        `HeroImage.clean()` es la regla real (aplica tambien desde el admin de
        Django y desde un shell), pero DRF no la corre sola: hay que armar la
        instancia resultante y llamarla explicitamente.
        """
        candidata = HeroImage(
            pk=self.instance.pk if self.instance else None,
            is_active=attrs.get(
                'is_active',
                self.instance.is_active if self.instance else True,
            ),
        )
        candidata.clean()
        return attrs


class AdminHeroImageViewSet(viewsets.ModelViewSet):
    """CRUD de fotos de portada.

    Lista todas (activas e inactivas) para que la app pueda mostrar el archivo
    completo y dejar rotar la portada sin volver a subir fotos.
    """
    queryset = HeroImage.objects.all()
    serializer_class = AdminHeroImageSerializer
    permission_classes = (IsAdminUser,)
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    pagination_class = None


class SiteTextsAdminView(APIView):
    """GET: textos editados. PUT `{texts: {clave: texto}}`: guarda; '' vuelve al texto por defecto."""
    permission_classes = (IsAdminUser,)

    def get(self, request):
        return Response({'texts': dict(SiteText.objects.values_list('key', 'value'))})

    def put(self, request):
        texts = request.data.get('texts')
        if not isinstance(texts, dict):
            return Response({'error': 'Falta "texts".'}, status=400)
        for key, value in texts.items():
            if key not in SITE_TEXT_KEYS:
                return Response({'error': f'Texto desconocido: {key}'}, status=400)
            if not isinstance(value, str) or len(value) > SITE_TEXT_MAX_LENGTH:
                return Response(
                    {'error': f'«{key}» debe ser texto de hasta {SITE_TEXT_MAX_LENGTH} caracteres.'},
                    status=400)
        for key, value in texts.items():
            value = value.strip()
            if value:
                SiteText.objects.update_or_create(key=key, defaults={'value': value})
            else:
                SiteText.objects.filter(key=key).delete()
        return self.get(request)
