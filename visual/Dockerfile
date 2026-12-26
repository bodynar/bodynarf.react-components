FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199
WORKDIR /suite
COPY package.json package-lock.json ./
RUN npm ci --no-fund --no-audit
COPY run.mjs baseline.json playwright.config.js index.html registry.jsx registry.spec.js ./
ENTRYPOINT ["node", "run.mjs"]
