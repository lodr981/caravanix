// JEN PRO INTERNÍ STYLEGUIDE (/cs/styleguide/): interaktivní ukázka komponent pro vybavení vozu.
// Z @caravanix/ui se neexportuje, odstraní se spolu se styleguidem. Nic nepočítá: texty i čísla jsou ukázková
// data ze styleguide.astro (ostrůvek Astro dostane jen serializovatelná data, proto ikony jako názvy z ICON_SET).
import { useState } from "react";
import { Badge, type BadgeTone } from "../components/Badge.tsx";
import { Button } from "../components/Button.tsx";
import { FuseBox } from "../components/FuseBox.tsx";
import { OptionTiles } from "../components/OptionTiles.tsx";
import { SegmentBar, type SegmentPart } from "../components/SegmentBar.tsx";
import { Stepper } from "../components/Stepper.tsx";
import { TextField } from "../components/TextField.tsx";
import { TilePicker, type PickerFilter } from "../components/TilePicker.tsx";
import { ICON_SET } from "../icons.tsx";

export type DemoBadge = { tone: BadgeTone; text: string };
export type DemoOption = { value: string; label: string; icon?: string; badge?: DemoBadge; detail?: string; share?: number; sub?: string };
export type DemoArea = { name: string; legend: string; icon?: string; hint?: string; value: string | null; options: DemoOption[] };
export type DemoBar = { label: string; parts: SegmentPart[] };
export type DemoPickerTile = { id: string; label: string; detail: string; aria: string; icon?: string; group: string; keywords?: string; custom?: boolean };
export type DemoSlot = { id: string; title: string; valueText: string; icon?: string; description: string };
export type VybaveniDemoData = {
  t: Record<string, string>;
  areas: DemoArea[];
  /** Pruh podle volby v první oblasti (klíč = hodnota volby). */
  bars: Record<string, DemoBar>;
  /** Další pruhy: úzká část a jen jedna část. */
  barsExtra: DemoBar[];
  badges: DemoBadge[];
  filters: PickerFilter[];
  tiles: DemoPickerTile[];
  limit: number;
  slots: DemoSlot[];
  capacity: number;
};

const icon = (name?: string) => {
  const Icon = ICON_SET.find((i) => i.name === name)?.Icon;
  return Icon ? <Icon className="cx-icon" /> : undefined;
};
const fill = (s: string | undefined, v: Record<string, string | number>) => (s ?? "").replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function VybaveniDemo({ d }: { d: VybaveniDemoData }) {
  const { t } = d;
  const [choice, setChoice] = useState<Record<string, string | null>>(() => Object.fromEntries(d.areas.map((a) => [a.name, a.value])));
  const [ks, setKs] = useState(1);
  const [nazev, setNazev] = useState("");
  const [search, setSearch] = useState("");
  const all = d.filters[0]?.value ?? "";
  const [filter, setFilter] = useState(all);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [announce, setAnnounce] = useState("");
  const [okruhu, setOkruhu] = useState(6);
  const [vybrany, setVybrany] = useState("");

  const first = d.areas[0];
  const bar = d.bars[(first && choice[first.name]) ?? ""] ?? Object.values(d.bars)[0];

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const q = norm(search.trim());
  const found = d.tiles.filter(
    (x) => x.custom || ((filter === all || x.group.split(" ").includes(filter)) && (!q || norm(`${x.label} ${x.keywords ?? ""}`).includes(q))),
  );
  const full = total >= d.limit;

  return (
    <div className="vyb">
      <div className="vyb__block">
        <h3 className="vyb__h">{t["tiles.title"]}</h3>
        {d.areas.map((a) => (
          <OptionTiles
            key={a.name}
            name={a.name}
            legend={
              <>
                {icon(a.icon)}
                {a.legend}
              </>
            }
            hint={a.hint}
            value={choice[a.name] ?? null}
            onChange={(v) => setChoice((c) => ({ ...c, [a.name]: v }))}
            options={a.options.map((o) => ({
              value: o.value,
              label: o.label,
              icon: icon(o.icon),
              badge: o.badge ? <Badge tone={o.badge.tone}>{o.badge.text}</Badge> : undefined,
              detail: o.detail,
              share: o.share,
              sub: o.sub,
            }))}
          />
        ))}
      </div>

      <div className="vyb__block">
        <h3 className="vyb__h">{t["bar.title"]}</h3>
        <p className="cx-hint vyb__lead">{t["bar.note"]}</p>
        {bar ? <SegmentBar label={bar.label} parts={bar.parts} /> : null}
        {d.barsExtra.map((b, i) => (
          <SegmentBar key={i} label={b.label} parts={b.parts} />
        ))}
      </div>

      <div className="vyb__block">
        <h3 className="vyb__h">{t["badges.title"]}</h3>
        <div className="cx-badges">
          {d.badges.map((b) => (
            <Badge key={b.tone} tone={b.tone}>
              {b.text}
            </Badge>
          ))}
        </div>
      </div>

      <div className="vyb__block">
        <h3 className="vyb__h">{t["fields.title"]}</h3>
        <div className="vyb__two">
          <Stepper
            label={t["stepper.label"]}
            value={ks}
            onChange={setKs}
            min={1}
            max={50}
            decLabel={t["stepper.dec"] ?? ""}
            incLabel={t["stepper.inc"] ?? ""}
            unit={t["stepper.unit"]}
            hint={t["stepper.hint"]}
          />
          <TextField label={t["text.label"]} value={nazev} onChange={setNazev} placeholder={t["text.placeholder"]} hint={t["text.hint"]} maxLength={40} />
        </div>
      </div>

      <div className="vyb__block">
        <h3 className="vyb__h">{t["picker.title"]}</h3>
        <TilePicker
          searchLabel={t["picker.search"] ?? ""}
          searchPlaceholder={t["picker.placeholder"]}
          search={search}
          onSearch={setSearch}
          filterLegend={t["picker.filter"] ?? ""}
          filters={d.filters}
          filter={filter}
          onFilter={setFilter}
          resultsText={fill(t["picker.results"], { n: found.filter((x) => !x.custom).length })}
          announce={announce}
          tiles={found.map((x) => {
            const k = counts[x.id] ?? 0;
            return {
              id: x.id,
              label: x.label,
              detail: x.detail,
              icon: icon(x.icon),
              custom: x.custom,
              countText: k ? fill(t["picker.added"], { k }) : undefined,
              ariaLabel: fill(k ? t["picker.ariaMore"] : t["picker.aria"], { n: x.aria }),
              disabled: full,
              onAdd: () => {
                setCounts((c) => ({ ...c, [x.id]: (c[x.id] ?? 0) + 1 }));
                setAnnounce(fill(t["picker.announce"], { n: x.label, k: k + 1 }));
              },
            };
          })}
        />
        {full ? <p className="cx-hint vyb__lead">{fill(t["picker.limit"], { n: d.limit })}</p> : null}
        <div className="cx-btns">
          <Button
            variant="quiet"
            onClick={() => {
              setCounts({});
              setAnnounce("");
            }}
          >
            {t["picker.reset"]}
          </Button>
        </div>
      </div>

      <div className="vyb__block">
        <h3 className="vyb__h">{t["fuse.title"]}</h3>
        <Stepper
          label={t["fuse.stepper"]}
          value={okruhu}
          onChange={setOkruhu}
          min={0}
          max={d.slots.length}
          decLabel={t["fuse.dec"] ?? ""}
          incLabel={t["fuse.inc"] ?? ""}
        />
        <FuseBox
          label={t["fuse.label"] ?? ""}
          countText={fill(t["fuse.count"], { n: okruhu, c: d.capacity })}
          capacity={d.capacity}
          emptyText={t["fuse.empty"] ?? ""}
          slots={d.slots.slice(0, okruhu).map((s, i) => ({
            ...s,
            icon: icon(s.icon),
            description: i >= d.capacity ? `${s.description} ${t["fuse.over"] ?? ""}` : s.description,
            onSelect: () => setVybrany(fill(t["fuse.selected"], { n: s.title })),
          }))}
        />
        <p className="cx-hint vyb__lead" aria-live="polite">
          {vybrany}
        </p>
      </div>
    </div>
  );
}
