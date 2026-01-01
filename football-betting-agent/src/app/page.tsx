"use client";

import { useMemo, useState } from "react";
import { computeMatchInsights, formatPercentage } from "@/lib/agent";
import { getMatchSummary, type MarketOdds, upcomingMatches } from "@/lib/matches";
import { findTeamById, teams } from "@/lib/teams";
import ProbabilityBar from "./components/ProbabilityBar";

const defaultBankroll = 1000;

const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));

const formatEdge = (edge: number) =>
  `${edge > 0 ? "+" : ""}${edge.toFixed(1)}% value`;

const priceFields: { key: keyof MarketOdds; label: string }[] = [
  { key: "homeWin", label: "Home Win" },
  { key: "draw", label: "Draw" },
  { key: "awayWin", label: "Away Win" },
  { key: "over25", label: "Over 2.5" },
  { key: "under25", label: "Under 2.5" },
  { key: "bothTeamsScoreYes", label: "BTTS Yes" },
  { key: "bothTeamsScoreNo", label: "BTTS No" },
];

export default function Home() {
  const [selectedFixtureId, setSelectedFixtureId] = useState(
    upcomingMatches[0]?.id ?? "",
  );
  const [bankroll, setBankroll] = useState(defaultBankroll);

  const [customHomeTeamId, setCustomHomeTeamId] = useState(teams[0]?.id ?? "");
  const [customAwayTeamId, setCustomAwayTeamId] = useState(teams[1]?.id ?? "");
  const [customOdds, setCustomOdds] = useState<MarketOdds>(() => ({
    homeWin: 1.9,
    draw: 3.4,
    awayWin: 3.8,
    over25: 1.95,
    under25: 1.85,
    bothTeamsScoreYes: 1.8,
    bothTeamsScoreNo: 2.05,
  }));

  const selectedFixture = useMemo(
    () => getMatchSummary(selectedFixtureId),
    [selectedFixtureId],
  );

  const fixtureInsights = useMemo(() => {
    if (!selectedFixture) return undefined;
    return computeMatchInsights(
      selectedFixture.home,
      selectedFixture.away,
      selectedFixture.match.odds,
      bankroll,
    );
  }, [selectedFixture, bankroll]);

  const leaderboard = useMemo(() => {
    return upcomingMatches
      .map((fixture) => {
        const home = findTeamById(fixture.homeTeamId);
        const away = findTeamById(fixture.awayTeamId);
        if (!home || !away) return undefined;
        const insights = computeMatchInsights(home, away, fixture.odds, bankroll);
        const topPick = insights.recommendations[0];
        return {
          id: fixture.id,
          label: `${home.name} vs ${away.name}`,
          kickoff: fixture.kickoff,
          league: fixture.league,
          venue: fixture.venue,
          risk: insights.riskRating,
          summary: topPick
            ? `${topPick.label} @ ${topPick.marketOdds.toFixed(
                2,
              )} • ${formatEdge(topPick.edge)}`
            : "No clear edge detected",
          edge: topPick?.edge ?? 0,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .sort((a, b) => b.edge - a.edge);
  }, [bankroll]);

  const customHomeTeam = findTeamById(customHomeTeamId);
  const customAwayTeam = findTeamById(customAwayTeamId);

  const customInsights = useMemo(() => {
    if (!customHomeTeam || !customAwayTeam || customHomeTeam.id === customAwayTeam.id) {
      return undefined;
    }
    return computeMatchInsights(
      customHomeTeam,
      customAwayTeam,
      customOdds,
      bankroll,
    );
  }, [customHomeTeam, customAwayTeam, customOdds, bankroll]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 px-4 py-10 text-zinc-50 md:px-8 lg:px-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8">
        <header className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-md">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.4em] text-emerald-400/80">
                EdgeFinder v1.0
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">
                Football Betting Intelligence Hub
              </h1>
              <p className="mt-3 max-w-2xl text-base text-zinc-200/90">
                Quantified matchup modelling, value screening, and bankroll discipline tools
                for upcoming fixtures and custom betting scenarios. Feed the agent your odds,
                and we surface edges worth acting on.
              </p>
            </div>
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-black/40 p-5 text-sm text-zinc-100">
              <span className="uppercase tracking-[0.33em] text-emerald-300/80">
                Bankroll
              </span>
              <div className="flex items-baseline gap-2 text-3xl font-semibold">
                <span className="text-emerald-300">$</span>
                <span>{bankroll.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={200}
                max={5000}
                step={50}
                value={bankroll}
                onChange={(event) => setBankroll(Number(event.target.value))}
                className="accent-emerald-400"
              />
              <p className="text-xs text-zinc-400">
                Dial the bankroll to let the agent calculate stake sizing guidelines.
              </p>
            </div>
          </div>
        </header>

        <main className="grid gap-6 lg:grid-cols-[2fr_1.1fr]">
          <section className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-white">
                    Market Radar
                  </h2>
                  <p className="mt-2 max-w-xl text-sm text-zinc-300">
                    Agent scans upcoming fixtures and ranks actionable value. Pick a match to
                    deep dive probabilities, recommended markets, and risk posture.
                  </p>
                </div>
                <select
                  value={selectedFixtureId}
                  onChange={(event) => setSelectedFixtureId(event.target.value)}
                  className="rounded-2xl border border-white/10 bg-black/60 px-4 py-2 text-sm text-white transition hover:border-emerald-400/70"
                >
                  {leaderboard.map((fixture) => (
                    <option key={fixture.id} value={fixture.id}>
                      {fixture.label} • {formatDateTime(fixture.kickoff)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {leaderboard.map((fixture) => (
                  <button
                    key={fixture.id}
                    type="button"
                    onClick={() => setSelectedFixtureId(fixture.id)}
                    className={`group flex flex-col gap-3 rounded-2xl border p-4 text-left transition ${
                      fixture.id === selectedFixtureId
                        ? "border-emerald-400/80 bg-black/60"
                        : "border-white/10 bg-black/40 hover:border-emerald-300/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col text-sm uppercase tracking-[0.2em] text-zinc-400">
                        <span>{fixture.league}</span>
                        <span>{formatDateTime(fixture.kickoff)}</span>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          fixture.risk === "low"
                            ? "bg-emerald-400/20 text-emerald-200"
                            : fixture.risk === "medium"
                              ? "bg-amber-400/20 text-amber-200"
                              : "bg-rose-500/20 text-rose-200"
                        }`}
                      >
                        {fixture.risk.toUpperCase()} RISK
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-white">
                        {fixture.label}
                      </p>
                      <p className="mt-2 text-sm text-zinc-300">
                        {fixture.summary}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedFixture && fixtureInsights && (
              <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur">
                <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-white">
                      {selectedFixture.home.name} vs {selectedFixture.away.name}
                    </h3>
                    <p className="mt-1 text-sm text-zinc-400">
                      {selectedFixture.match.league} • {selectedFixture.match.venue} •{" "}
                      {formatDateTime(selectedFixture.match.kickoff)}
                    </p>
                    <p className="mt-2 text-sm text-zinc-200/90">
                      {selectedFixture.match.narrative}
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/60 p-4 text-sm">
                    <span className="text-xs uppercase tracking-[0.3em] text-emerald-300/80">
                      Risk Posture
                    </span>
                    <span className="text-lg font-semibold text-white">
                      {fixtureInsights.riskRating === "low"
                        ? "Controlled market — favourable edge."
                        : fixtureInsights.riskRating === "medium"
                          ? "Moderate variance — stake within plan."
                          : "High volatility — limit exposure."}
                    </span>
                    <span className="text-xs text-zinc-400">
                      Top edge: {fixtureInsights.recommendations[0]?.edge.toFixed(1) ?? "0.0"}%
                    </span>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
                  <div className="flex flex-col gap-6">
                    <div className="grid gap-4">
                      <ProbabilityBar
                        label="Home Win Probability"
                        value={fixtureInsights.probabilities.homeWin}
                        accent="green"
                      />
                      <ProbabilityBar
                        label="Draw Probability"
                        value={fixtureInsights.probabilities.draw}
                        accent="purple"
                      />
                      <ProbabilityBar
                        label="Away Win Probability"
                        value={fixtureInsights.probabilities.awayWin}
                        accent="orange"
                      />
                      <ProbabilityBar
                        label="Over 2.5 Goals"
                        value={fixtureInsights.probabilities.over25}
                        accent="blue"
                      />
                      <ProbabilityBar
                        label="Both Teams To Score"
                        value={fixtureInsights.probabilities.bothTeamsScore}
                        accent="green"
                      />
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/40 p-5 text-sm text-zinc-200">
                      <h4 className="text-base font-semibold text-white">
                        Expected Goals Snapshot
                      </h4>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                            Home xG
                          </span>
                          <p className="mt-1 text-2xl font-semibold text-emerald-300">
                            {fixtureInsights.probabilities.expectedGoals.home.toFixed(2)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                            Away xG
                          </span>
                          <p className="mt-1 text-2xl font-semibold text-sky-300">
                            {fixtureInsights.probabilities.expectedGoals.away.toFixed(2)}
                          </p>
                        </div>
                        <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                          <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                            Match Total
                          </span>
                          <p className="mt-1 text-2xl font-semibold text-white">
                            {fixtureInsights.probabilities.expectedGoals.total.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-5">
                    <div className="rounded-2xl border border-white/10 bg-black/50 p-5">
                      <h4 className="text-base font-semibold text-white">
                        Agent&apos;s Recommended Plays
                      </h4>
                      <div className="mt-4 flex flex-col gap-4">
                        {fixtureInsights.recommendations.length ? (
                          fixtureInsights.recommendations.map((pick) => (
                            <div
                              key={pick.id}
                              className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 p-4 text-sm text-emerald-100"
                            >
                              <p className="text-base font-semibold text-white">
                                {pick.label}
                              </p>
                              <p className="mt-1 text-sm text-emerald-200/90">
                                Price {pick.marketOdds.toFixed(2)} • {formatEdge(pick.edge)} •{" "}
                                Confidence {pick.confidence.toFixed(1)}%
                              </p>
                              <p className="mt-2 text-xs text-emerald-100/80">
                                {pick.rationale}
                              </p>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-zinc-300">
                            Market is efficiently priced — agent found no edges above threshold.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-black/50 p-5 text-sm text-zinc-200">
                      <h4 className="text-base font-semibold text-white">
                        Stake Guidance
                      </h4>
                      <p className="mt-2 text-sm text-zinc-300">
                        Suggested stake:{" "}
                        <span className="font-semibold text-white">
                          ${fixtureInsights.bankrollPlan.suggestedStake.toFixed(2)}
                        </span>{" "}
                        ({fixtureInsights.bankrollPlan.kellyFraction.toFixed(1)}% Kelly)
                      </p>
                      <p className="mt-3 text-xs text-zinc-400">
                        {fixtureInsights.bankrollPlan.caution}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          <aside className="flex flex-col gap-6">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <h3 className="text-xl font-semibold text-white">
                Custom Bet Builder
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                Configure any matchup and align your book odds. The agent recalculates value,
                probabilities, and stake sizing instantly.
              </p>

              <div className="mt-5 flex flex-col gap-4 text-sm">
                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                    Home Team
                  </span>
                  <select
                    value={customHomeTeamId}
                    onChange={(event) => setCustomHomeTeamId(event.target.value)}
                    className="rounded-xl border border-white/10 bg-black/60 px-3 py-2"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.league} • {team.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                    Away Team
                  </span>
                  <select
                    value={customAwayTeamId}
                    onChange={(event) => setCustomAwayTeamId(event.target.value)}
                    className="rounded-xl border border-white/10 bg-black/60 px-3 py-2"
                  >
                    {teams.map((team) => (
                      <option key={team.id} value={team.id}>
                        {team.league} • {team.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-3 md:grid-cols-2">
                  {priceFields.map(({ key, label }) => (
                    <label
                      key={key}
                      className="flex flex-col gap-1 text-xs uppercase tracking-[0.25em] text-zinc-400"
                    >
                      {label}
                      <input
                        type="number"
                        step="0.01"
                        min="1.01"
                        value={customOdds[key]}
                        onChange={(event) =>
                          setCustomOdds((prev) => ({
                            ...prev,
                            [key]: Number(event.target.value),
                          }))
                        }
                        className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {customInsights ? (
                <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/60 p-5 text-sm text-zinc-200">
                  <h4 className="text-base font-semibold text-white">
                    Model Output
                  </h4>
                  <div className="grid gap-3">
                    <div className="flex items-center justify-between text-sm">
                      <span>Home win probability</span>
                      <span className="font-semibold">
                        {formatPercentage(customInsights.probabilities.homeWin)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Draw probability</span>
                      <span className="font-semibold">
                        {formatPercentage(customInsights.probabilities.draw)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Away win probability</span>
                      <span className="font-semibold">
                        {formatPercentage(customInsights.probabilities.awayWin)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>Over 2.5 goals</span>
                      <span className="font-semibold">
                        {formatPercentage(customInsights.probabilities.over25)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span>BTTS Yes</span>
                      <span className="font-semibold">
                        {formatPercentage(customInsights.probabilities.bothTeamsScore)}
                      </span>
                    </div>
                  </div>
                  <div>
                    <h5 className="text-xs uppercase tracking-[0.25em] text-zinc-400">
                      Suggested Bets
                    </h5>
                    <div className="mt-3 flex flex-col gap-3">
                      {customInsights.recommendations.length ? (
                        customInsights.recommendations.map((pick) => (
                          <div
                            key={pick.id}
                            className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-3 text-xs text-emerald-100"
                          >
                            <p className="text-sm font-semibold text-white">
                              {pick.label} @ {pick.marketOdds.toFixed(2)} ({formatEdge(pick.edge)})
                            </p>
                            <p className="mt-1 text-[0.7rem] text-emerald-100/80">
                              Confidence {pick.confidence.toFixed(1)}% • {pick.rationale}
                            </p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-zinc-400">
                          No edges detected with the provided prices.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-black/50 p-3 text-xs text-zinc-400">
                    <p>
                      Stake guidance:{" "}
                      <span className="font-semibold text-white">
                        ${customInsights.bankrollPlan.suggestedStake.toFixed(2)}
                      </span>{" "}
                      (Kelly {customInsights.bankrollPlan.kellyFraction.toFixed(1)}%).
                    </p>
                    <p className="mt-2">{customInsights.bankrollPlan.caution}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-6 text-sm text-zinc-400">
                  Choose distinct teams to run the model. Odds must be positive decimal prices.
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <h3 className="text-xl font-semibold text-white">
                Agent Notes
              </h3>
              <ul className="mt-4 flex flex-col gap-3 text-sm text-zinc-300">
                <li>
                  Model blends team strength ratings, form momentum, tactical tempo, and
                  injury drag to project expected goals and Poisson-distributed scorelines.
                </li>
                <li>
                  Recommendations trigger when estimated edge surpasses 2.5% threshold. No edge
                  suggests passing on the market rather than forcing action.
                </li>
                <li>
                  Bankroll sizing leverages a tempered Kelly criterion capped at 25% to cushion
                  variance and align with risk-aware staking.
                </li>
                <li>
                  Refresh odds frequently — market movement impacts value rapidly. Feed latest
                  prices into the custom builder to stay ahead.
                </li>
              </ul>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
