# Optional site-wide analytics

The application provides opt-in local counts immediately. With no database binding, the Pages endpoint discards events. To enable aggregate site-wide counts, create a Cloudflare D1 database, execute schema.sql, bind it as USAGE_DB under the existing Pages project > Settings > Bindings (production), and redeploy. Enable Cloudflare Web Analytics under Metrics separately for actual site traffic and performance. No analytics credentials belong in the source repository.

Query the D1 console for model popularity:
SELECT event_key, SUM(n) AS events FROM usage_daily WHERE kind='model' GROUP BY event_key ORDER BY events DESC;

Use kind='tool' or kind='export' for tools and export counts. These are opt-in event counts, not unique visitors. The endpoint accepts only enumerated public model IDs, tool IDs and export formats. It does not store identifiers, IP addresses, private model data or arbitrary input. Platform-level request logs are controlled separately by the account. Public writes are approximate and susceptible to automated requests; configure Cloudflare rate limiting for /api/usage before relying on them. Choose a retention policy; for example DELETE FROM usage_daily WHERE day < date('now','-90 days');. No public read endpoint.

Search Console: add the domain or URL-prefix property, complete the ownership challenge shown in the account, submit https://meshmakery.com/sitemap.xml. Neither verification nor indexing is performed by a code push.
