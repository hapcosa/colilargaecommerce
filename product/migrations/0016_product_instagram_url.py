from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('product', '0015_product_type_without_choices'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='instagram_url',
            field=models.URLField(blank=True, default='', max_length=500),
        ),
    ]
