FROM php:8.2-apache

# Copia todo el proyecto dentro de la carpeta pública de Apache
COPY . /var/www/html/

# Asigna permisos de lectura y ejecución al servidor web
RUN chown -R www-data:www-data /var/www/html

EXPOSE 80