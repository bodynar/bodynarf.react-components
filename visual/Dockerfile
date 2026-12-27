FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199
USER pwuser
RUN mkdir -p /home/pwuser/suite
WORKDIR /home/pwuser/suite
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-fund --no-audit
COPY --chown=pwuser:pwuser archive.mjs archive.test.mjs ./
RUN timeout 90s node --test archive.test.mjs
COPY --chown=pwuser:pwuser run.mjs baseline.json playwright.config.js index.html registry.jsx registry.spec.js button.spec.js summary.spec.js filters.spec.js table.spec.js courses.spec.js profile.js ./
# check.mjs passes the local example as a named BuildKit context.
COPY --from=button-example --chown=pwuser:pwuser index.tsx style.scss ./button-example/
COPY --from=summary-example --chown=pwuser:pwuser index.tsx style.scss ./summary-example/
COPY --from=filters-example --chown=pwuser:pwuser index.tsx style.scss ./filters-example/
COPY --from=table-example --chown=pwuser:pwuser index.tsx style.scss ./table-example/
COPY --from=registry-example --chown=pwuser:pwuser index.tsx useRegistry.ts catalog.ts style.scss neutral.css ./registry-example/
ENTRYPOINT ["node", "run.mjs"]
