from django.urls import path

from .views import HeroImageListView, SiteTextsView

app_name = 'homepage'

urlpatterns = [
    path('hero', HeroImageListView.as_view()),
    path('texts', SiteTextsView.as_view()),
]
