import { PlaycallerApiError } from "@playcaller/sdk";
import { getPlaycallerClient } from "@/lib/playcaller";

export const dynamic = "force-dynamic";

// Declared locally rather than imported from the SDK's generated types: Fern's
// bundled .d.ts drops the nested `Response.Data.Item` shape on re-export through
// the flattened `PlaycallerApi` namespace (see sdks/CLAUDE.md's Fern DTS bug note
// for a related instance of the same class of bug).
interface NflGame {
  game_id?: string;
  status?: string;
  away_team?: { name?: string; abbreviation?: string };
  home_team?: { name?: string; abbreviation?: string };
  away_score?: number | null;
  home_score?: number | null;
}

interface NflStanding {
  abbr?: string;
  team_name?: string;
  division?: string;
  // The live API returns these as numeric strings (raw Postgres aggregate output),
  // not numbers — render as-is rather than coercing.
  wins?: string;
  losses?: string;
  ties?: string;
}

interface Signal {
  id: number;
  player_name: string;
  severity: "high" | "medium" | "low";
  summary: string;
}

type Games = NflGame[];
type Standings = NflStanding[];
type Signals = Signal[];

async function loadData() {
  const client = getPlaycallerClient();

  const [games, standings, signals] = await Promise.all([
    client.nfl.listNflGames({ limit: 6 }).catch(() => null),
    client.nfl.getNflStandings({}).catch(() => null),
    client.intelligence.getIntelligenceNews({ severity: "high", limit: 5 }).catch(() => null),
  ]);

  return {
    games: (games?.data ?? []) as Games,
    standings: (standings?.data ?? []).slice(0, 8) as Standings,
    signals: (signals?.data ?? []) as Signals,
  };
}

export default async function Home() {
  let apiKeyMissing = false;
  let loadError: string | null = null;
  let games: Games = [];
  let standings: Standings = [];
  let signals: Signals = [];

  try {
    ({ games, standings, signals } = await loadData());
  } catch (err) {
    if (err instanceof Error && err.message.includes("PLAYCALLER_API_KEY")) {
      apiKeyMissing = true;
    } else if (err instanceof PlaycallerApiError) {
      loadError = `PlayCaller API returned an error (${err.statusCode ?? "unknown status"}). Check your key and try again.`;
    } else {
      loadError = "Something went wrong fetching live data. Check the console for details.";
    }
  }

  return (
    <div className="wrap">
      <header className="hero">
        <h1>PlayCaller Starter</h1>
        <p>
          Live NFL games, standings, and high-severity injury signals — rendered server-side with{" "}
          <code>@playcaller/sdk</code> and a free Developer Sandbox key.
        </p>
        <div className="links">
          <a href="https://playcallerapp.com/developer" target="_blank" rel="noreferrer">
            Get a free API key →
          </a>
          <a href="https://playcallerapp.com/developer/docs.html" target="_blank" rel="noreferrer">
            Full API docs →
          </a>
        </div>
      </header>

      {apiKeyMissing && (
        <div className="error-box">
          <strong>No API key configured.</strong> Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and add a free Sandbox key from{" "}
          <a href="https://playcallerapp.com/developer" target="_blank" rel="noreferrer">
            playcallerapp.com/developer
          </a>{" "}
          — no credit card required.
        </div>
      )}

      {loadError && !apiKeyMissing && <div className="error-box">{loadError}</div>}

      {!apiKeyMissing && !loadError && (
        <>
          <section>
            <h2>
              NFL Games <span className="tag">client.nfl.listNflGames()</span>
            </h2>
            <div className="grid">
              {games.length === 0 && <p className="empty">No games returned for this window.</p>}
              {games.map((g) => (
                <div className="card game-row" key={g.game_id}>
                  <span className="teams">
                    {g.away_team?.abbreviation ?? "?"} @ {g.home_team?.abbreviation ?? "?"}
                  </span>
                  <span className="meta">
                    {g.status ?? "scheduled"}
                    {g.away_score != null && g.home_score != null
                      ? ` · ${g.away_score}-${g.home_score}`
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2>
              Standings <span className="tag">client.nfl.getNflStandings()</span>
            </h2>
            <div className="card" style={{ padding: 0, overflow: "hidden" }}>
              <table className="standings-table">
                <thead>
                  <tr>
                    <th>Team</th>
                    <th>Division</th>
                    <th>W</th>
                    <th>L</th>
                    <th>T</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((s) => (
                    <tr key={s.abbr}>
                      <td>{s.team_name ?? s.abbr}</td>
                      <td>{s.division ?? "—"}</td>
                      <td>{s.wins ?? "0"}</td>
                      <td>{s.losses ?? "0"}</td>
                      <td>{s.ties ?? "0"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2>
              High-Severity Signals{" "}
              <span className="tag">client.intelligence.getIntelligenceNews()</span>
            </h2>
            <div className="grid">
              {signals.length === 0 && (
                <p className="empty">No high-severity signals right now — check back later.</p>
              )}
              {signals.map((s) => (
                <div className="card" key={s.id}>
                  <span className={`severity ${s.severity}`}>{s.severity}</span>
                  <span className="signal-title">{s.player_name}</span>
                  <div className="signal-summary">{s.summary}</div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <footer>
        Powered by{" "}
        <a href="https://playcallerapp.com" target="_blank" rel="noreferrer">
          PlayCaller
        </a>{" "}
        · MIT licensed ·{" "}
        <a href="https://github.com/CptBeerfest/playcaller-starter" target="_blank" rel="noreferrer">
          source on GitHub
        </a>
      </footer>
    </div>
  );
}
