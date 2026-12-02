# Interfacer API

Interfacer API is an integration platform for software teams. Instead of building and maintaining separate connections to hundreds of third-party services, developers call a single unified API. Interfacer handles OAuth and key management, automatic retries, rate-limit backoff, and webhook delivery, so product teams can ship integrations in days rather than quarters.

A demo site: https://interfacerapi.com

## llms.txt

`llms.txt` is generated from `sitemap.xml` and each page's title and meta description by `node scripts/generate-llms-txt.mjs`. To rebuild it on every commit, enable the repo's hooks once per checkout:

    git config core.hooksPath .githooks
