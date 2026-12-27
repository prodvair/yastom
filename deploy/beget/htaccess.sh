#!/bin/sh
# Запускать в Docker-окружении Beget из каталога САЙТА (там, где лежат public_html и app/):
#   sh app/deploy/beget/htaccess.sh
set -e
[ -d app ] || { echo "Нет каталога app/ — запускайте из каталога сайта"; exit 1; }
rm -f .htaccess
echo "PassengerNodejs $(which node)" >> .htaccess
echo "PassengerAppRoot $(realpath app)" >> .htaccess
echo "PassengerAppType node" >> .htaccess
echo "PassengerStartupFile passenger.cjs" >> .htaccess
mkdir -p app/tmp && touch app/tmp/restart.txt
echo "Готово. Содержимое .htaccess:"; cat .htaccess
