"use client";

import { useState, useCallback, useMemo } from "react";
import { FiCopy, FiCheck, FiPlus, FiTrash2 } from "react-icons/fi";

interface Props { locale?: string; }

interface Service {
  id: number;
  name: string;
  image: string;
  ports: string;
  volumes: string;
  envs: string;
  restart: string;
  dependsOn: number[];
}

let nextId = 1;

const PRESETS: { es: string; en: string; make: () => Omit<Service, "id"> }[] = [
  { es: "PostgreSQL", en: "PostgreSQL", make: () => ({ name: "db", image: "postgres:16-alpine", ports: "5432:5432", volumes: "pgdata:/var/lib/postgresql/data", envs: "POSTGRES_USER=app\nPOSTGRES_PASSWORD=cambiar\nPOSTGRES_DB=app", restart: "unless-stopped", dependsOn: [] }) },
  { es: "MySQL", en: "MySQL", make: () => ({ name: "db", image: "mysql:8.4", ports: "3306:3306", volumes: "mysqldata:/var/lib/mysql", envs: "MYSQL_ROOT_PASSWORD=cambiar\nMYSQL_DATABASE=app", restart: "unless-stopped", dependsOn: [] }) },
  { es: "MariaDB", en: "MariaDB", make: () => ({ name: "db", image: "mariadb:11", ports: "3306:3306", volumes: "mariadb:/var/lib/mysql", envs: "MARIADB_ROOT_PASSWORD=cambiar\nMARIADB_DATABASE=app", restart: "unless-stopped", dependsOn: [] }) },
  { es: "Redis", en: "Redis", make: () => ({ name: "cache", image: "redis:7-alpine", ports: "6379:6379", volumes: "", envs: "", restart: "unless-stopped", dependsOn: [] }) },
  { es: "MongoDB", en: "MongoDB", make: () => ({ name: "mongo", image: "mongo:7", ports: "27017:27017", volumes: "mongodata:/data/db", envs: "MONGO_INITDB_ROOT_USERNAME=root\nMONGO_INITDB_ROOT_PASSWORD=cambiar", restart: "unless-stopped", dependsOn: [] }) },
  { es: "App Node", en: "Node app", make: () => ({ name: "app", image: "miapp:latest", ports: "3000:3000", volumes: "", envs: "NODE_ENV=production\nDATABASE_URL=postgres://app:cambiar@db:5432/app", restart: "unless-stopped", dependsOn: [] }) },
  { es: "Nginx", en: "Nginx", make: () => ({ name: "web", image: "nginx:alpine", ports: "80:80", volumes: "./nginx.conf:/etc/nginx/nginx.conf:ro", envs: "", restart: "unless-stopped", dependsOn: [] }) },
];

const RESTART_OPTIONS = ["no", "always", "unless-stopped", "on-failure"];

function buildYaml(services: Service[]): string {
  const named = new Set<string>();
  const lines: string[] = ["services:", ""];
  services.forEach((s) => {
    lines.push(`  ${s.name || "service"}:`);
    if (s.image) lines.push(`    image: ${s.image}`);
    const ports = s.ports.split("\n").map((l) => l.trim()).filter(Boolean);
    if (ports.length) {
      lines.push(`    ports:`);
      ports.forEach((p) => lines.push(`      - "${p}"`));
    }
    const envs = s.envs.split("\n").map((l) => l.trim()).filter(Boolean);
    if (envs.length) {
      lines.push(`    environment:`);
      envs.forEach((e) => lines.push(`      - ${e}`));
    }
    const vols = s.volumes.split("\n").map((l) => l.trim()).filter(Boolean);
    if (vols.length) {
      lines.push(`    volumes:`);
      vols.forEach((v) => {
        lines.push(`      - ${v}`);
        const volName = v.startsWith(".") || /^[a-zA-Z]:/.test(v) ? null : v.split(":")[0];
        if (volName && !volName.includes("/") && !volName.includes("~") && !volName.endsWith(".conf")) named.add(volName);
      });
    }
    if (s.restart) lines.push(`    restart: ${s.restart}`);
    const deps = s.dependsOn
      .map((id) => services.find((o) => o.id === id))
      .filter((o): o is Service => Boolean(o) && o!.id !== s.id)
      .map((o) => o.name || "service");
    if (deps.length) {
      lines.push(`    depends_on:`);
      deps.forEach((d) => lines.push(`      - ${d}`));
    }
    lines.push("");
  });
  if (named.size) {
    lines.push("volumes:");
    [...named].forEach((n) => lines.push(`  ${n}:`));
  }
  return lines.join("\n").trimEnd() + "\n";
}

export default function DockerComposeGenerator({ locale = "es" }: Props) {
  const isEs = locale === "es";

  const [services, setServices] = useState<Service[]>([{ ...PRESETS[5].make(), id: nextId++ }, { ...PRESETS[0].make(), id: nextId++ }]);
  const [copied, setCopied] = useState(false);

  const yaml = useMemo(() => buildYaml(services), [services]);

  const addPreset = useCallback((make: () => Omit<Service, "id">) => {
    setServices((prev) => [...prev, { ...make(), id: nextId++ }]);
  }, []);

  const update = useCallback((id: number, patch: Partial<Service>) => {
    setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const remove = useCallback((id: number) => {
    setServices((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(yaml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }, [yaml]);

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-xl border border-border/20 bg-surface/30 p-4">
        <label className="block text-xs text-text-muted/70">{isEs ? "Añadir servicio rápido" : "Quick-add service"}</label>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button key={p.en} onClick={() => addPreset(p.make)} className="flex items-center gap-1 rounded-lg border border-border/30 bg-surface/60 px-3 py-2 text-sm font-medium text-text-muted transition-colors hover:text-text">
              <FiPlus className="text-xs" /> {isEs ? p.es : p.en}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {services.map((s) => (
          <div key={s.id} className="space-y-3 rounded-xl border border-border/20 bg-surface/20 p-4">
            <div className="flex items-center gap-2">
              <input value={s.name} onChange={(e) => update(s.id, { name: e.target.value.replace(/\s/g, "-").toLowerCase() })} placeholder={isEs ? "nombre-servicio" : "service-name"} className="w-44 rounded-lg border border-border/30 bg-surface/60 px-3 py-2 font-mono text-sm text-text" />
              <input value={s.image} onChange={(e) => update(s.id, { image: e.target.value })} placeholder="imagen:tag" className="flex-1 rounded-lg border border-border/30 bg-surface/60 px-3 py-2 font-mono text-sm text-text" />
              <button onClick={() => remove(s.id)} aria-label="remove" className="rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition-colors hover:bg-red-500/20"><FiTrash2 /></button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {([
                ["ports", "Puertos (host:cont)", "8000:8000"],
                ["volumes", isEs ? "Volúmenes" : "Volumes", "./data:/data"],
                ["envs", "Variables (KEY=valor)", "NODE_ENV=production"],
              ] as const).map(([key, label, ph]) => (
                <div key={key}>
                  <label className="mb-1 block text-xs text-text-muted/70">{label}</label>
                  <textarea value={s[key]} onChange={(e) => update(s.id, { [key]: e.target.value } as Partial<Service>)} placeholder={ph} rows={3} className="w-full resize-none rounded-lg border border-border/30 bg-surface/60 px-3 py-2 font-mono text-xs text-text" />
                </div>
              ))}
            </div>
            <div>
              <label className="mb-2 block text-xs text-text-muted/70">restart</label>
              <div className="flex flex-wrap gap-1.5">
                {RESTART_OPTIONS.map((r) => (
                  <button key={r} onClick={() => update(s.id, { restart: r })} className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${s.restart === r ? "border-primary/50 bg-primary/10 text-primary" : "border-border/30 bg-surface/60 text-text-muted hover:text-text"}`}>{r}</button>
                ))}
              </div>
            </div>
            {services.length > 1 && (
              <div>
                <label className="mb-2 block text-xs text-text-muted/70">depends_on</label>
                <div className="flex flex-wrap gap-1.5">
                  {services.filter((o) => o.id !== s.id).map((o) => {
                    const active = s.dependsOn.includes(o.id);
                    return (
                      <button key={o.id} onClick={() => update(s.id, { dependsOn: active ? s.dependsOn.filter((d) => d !== o.id) : [...s.dependsOn, o.id] })} className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${active ? "border-primary/50 bg-primary/10 text-primary" : "border-border/30 bg-surface/60 text-text-muted hover:text-text"}`}>
                        {o.name || `service-${o.id}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-text-muted">docker-compose.yml</label>
          <button onClick={copy} className="flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/20">
            {copied ? <><FiCheck className="text-xs" /> {isEs ? "Copiado" : "Copied"}</> : <><FiCopy className="text-xs" /> {isEs ? "Copiar" : "Copy"}</>}
          </button>
        </div>
        <pre className="max-h-[420px] overflow-auto rounded-xl border border-border/30 bg-surface/40 px-4 py-3 font-mono text-xs leading-relaxed text-text">{yaml}</pre>
      </div>
    </div>
  );
}
