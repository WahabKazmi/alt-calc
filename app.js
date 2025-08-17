(() => {
  const form = document.getElementById('calc-form');
  const circulatingSupplyInput = document.getElementById('circulatingSupply');
  const athInput = document.getElementById('ath');
  const currentPriceInput = document.getElementById('currentPrice');

  const resultsSection = document.getElementById('results');
  const currentMarketCapEl = document.getElementById('currentMarketCap');
  const requiredMarketCapEl = document.getElementById('requiredMarketCap');
  const potentialGainEl = document.getElementById('potentialGain');

  const usd = new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

  const pct = new Intl.NumberFormat(undefined, {
    style: 'percent',
    maximumFractionDigits: 2,
  });

  function toNumber(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  // Parse numbers that may include M (million) or B (billion) suffixes, e.g., "500M", "1.2B"
  function parseWithSuffix(raw) {
    if (typeof raw !== 'string') return toNumber(raw);
    const trimmed = raw.trim();
    if (trimmed === '') return 0;

    const match = trimmed.match(/^([0-9]+(?:\.[0-9]+)?)\s*([mMbB])?$/);
    if (!match) {
      return toNumber(trimmed);
    }
    const base = Number(match[1]);
    const suffix = match[2];
    if (!Number.isFinite(base)) return 0;
    if (!suffix) return base;
    if (suffix === 'M' || suffix === 'm') return base * 1_000_000;
    if (suffix === 'B' || suffix === 'b') return base * 1_000_000_000;
    return base;
  }

  // Format large USD values using M/B suffixes
  function formatUsdCompactMB(value) {
    if (!Number.isFinite(value)) return '$0';
    if (value >= 1_000_000_000) {
      return `$${(value / 1_000_000_000).toFixed(2)}B`;
    }
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(2)}M`;
    }
    return usd.format(value);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const circulatingSupply = parseWithSuffix(circulatingSupplyInput.value);
    const ath = toNumber(athInput.value);
    const currentPrice = toNumber(currentPriceInput.value);

    if (circulatingSupply <= 0 || ath <= 0 || currentPrice <= 0) {
      resultsSection.classList.add('hidden');
      return;
    }

    // Step 1: circulating_supply_usd = circulatingSupply * currentPrice
    const circulating_supply_usd = circulatingSupply * currentPrice;

    // Step 2: Required market cap at ATH = circulating supply × ATH
    const requiredMarketCapAtATH = circulatingSupply * ath;

    // Also show current market cap for context
    const currentMarketCap = circulating_supply_usd;

    // Percentage gain from current price to ATH
    // gain = ((ATH - currentPrice) / currentPrice) * 100
    const gainFraction = (ath - currentPrice) / currentPrice;

    currentMarketCapEl.textContent = usd.format(currentMarketCap);
    requiredMarketCapEl.textContent = formatUsdCompactMB(requiredMarketCapAtATH);
    potentialGainEl.textContent = pct.format(gainFraction);

    resultsSection.classList.remove('hidden');
  });
})();

