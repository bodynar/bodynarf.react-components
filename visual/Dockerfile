FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199
USER pwuser
RUN mkdir -p /home/pwuser/suite
WORKDIR /home/pwuser/suite
COPY --chown=pwuser:pwuser package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY --chown=pwuser:pwuser archive.mjs archive.test.mjs ./
RUN timeout 30s node --test archive.test.mjs
COPY --chown=pwuser:pwuser run.mjs baseline.json playwright.config.js index.html registry.jsx registry.spec.js profile.js ./
ENTRYPOINT ["node", "run.mjs"]
