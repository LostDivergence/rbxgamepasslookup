const USER_AGENT = "Mozilla/5.0 (compatible; RobloxGamePassLookup/1.0)";

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "text/html,application/json"
    },
    signal: AbortSignal.timeout(12000)
  });

  if (response.status === 429) {
    throw new Error("Roblox 요청 제한(429)에 걸렸습니다. 잠시 후 다시 시도해 주세요.");
  }

  if (!response.ok) {
    throw new Error(`Roblox 요청 실패: HTTP ${response.status}`);
  }

  return response.text();
}

async function fetchPassInfo(passId) {
  const url = `https://apis.roblox.com/game-passes/v1/game-passes/${passId}/product-info`;
  const response = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      "Accept": "application/json"
    },
    signal: AbortSignal.timeout(12000)
  });

  if (response.status === 429) {
    throw new Error("Roblox 요청 제한(429)에 걸렸습니다. 잠시 후 다시 시도해 주세요.");
  }

  if (response.status === 404) {
    throw new Error("해당 게임패스를 찾을 수 없습니다.");
  }

  if (!response.ok) {
    throw new Error(`게임패스 정보 조회 실패: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (!data || data.TargetId == null || data.ProductType !== "Game Pass") {
    throw new Error("유효한 게임패스 정보를 확인할 수 없습니다.");
  }

  return data;
}

/**
 * Roblox game pass pages may include a link to the experience that uses the pass.
 * This is page parsing, not a documented Roblox API contract. Roblox can change
 * the markup or omit the link, so a null result is expected for some passes.
 */
async function findExperienceLink(passId) {
  const html = await fetchText(`https://www.roblox.com/game-pass/${passId}`);

  const candidates = new Set();

  // First look for explicit experience links in the rendered page HTML.
  const hrefRegex = /(?:href|content)=["']([^"']*\/games\/\d+[^"']*)["']/gi;
  for (const match of html.matchAll(hrefRegex)) {
    const value = match[1].replaceAll("&amp;", "&");
    const idMatch = value.match(/\/games\/(\d+)/i);
    if (idMatch) candidates.add(idMatch[1]);
  }

  // Also inspect embedded JSON/text for Place IDs paired with game URLs.
  const gamePathRegex = /(?:https?:\\?\/\\?\/www\.roblox\.com)?\\?\/games\\?\/(\d+)/gi;
  for (const match of html.matchAll(gamePathRegex)) {
    candidates.add(match[1]);
  }

  // Avoid guessing when the page contains no clear experience link.
  if (candidates.size === 0) return null;

  // Use the first distinct game URL explicitly present on the pass page.
  const placeId = [...candidates][0];
  return {
    placeId,
    url: `https://www.roblox.com/games/${placeId}`
  };
}

async function lookupGamePass(passId) {
  const info = await fetchPassInfo(passId);
  let experience = null;

  try {
    experience = await findExperienceLink(passId);
  } catch (error) {
    // Keep the valid Game Pass URL even if the experience page cannot be parsed.
    if (error.name !== "AbortError" && error.name !== "TimeoutError") {
      console.warn("[Roblox] Experience link extraction failed:", error.message);
    }
  }

  return {
    passUrl: `https://www.roblox.com/game-pass/${passId}`,
    gameUrl: experience?.url ?? null,
    placeId: experience?.placeId ?? null,
    passName: info.Name ?? null
  };
}

module.exports = { lookupGamePass };
