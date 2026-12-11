# DriveX — PHP + Apache konteyneri (Render.com, Railway, Fly.io va h.k. uchun)
FROM php:8.3-apache

RUN a2enmod rewrite headers expires \
 && printf '<Directory /var/www/html>\n    AllowOverride All\n</Directory>\n' > /etc/apache2/conf-enabled/allow-override.conf \
 && sed -ri 's/^Listen 80$/Listen ${PORT}/' /etc/apache2/ports.conf \
 && sed -ri 's/<VirtualHost \*:80>/<VirtualHost *:${PORT}>/' /etc/apache2/sites-available/000-default.conf

ENV PORT=10000
COPY . /var/www/html/
RUN rm -rf /var/www/html/database/data /var/www/html/docs /var/www/html/install.php \
 && mkdir -p /var/www/html/database/data /var/www/html/uploads/cars \
 && chown -R www-data:www-data /var/www/html/database /var/www/html/uploads

EXPOSE 10000
