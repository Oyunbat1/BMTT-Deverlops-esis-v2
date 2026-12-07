"use client";

import { Copy } from "lucide-react";
import { useState } from "react";
import { USERS_SAMPLE } from "@/lib/admin-sample";
import { ROLE_LABEL, type Role } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { AdminPage, Empty, FilterBar, Panel, Pill, Select, Switch, TD, TH, TR, useDemoToast } from "../kit";

/** v1: MicrosoftRolesTab → entra-users (LMS partners + Entra roles) */
export function UserRoles() {
  const [users, setUsers] = useState(USERS_SAMPLE.map((u) => ({ ...u, role: u.role as Role })));
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "on" | "off">("all");
  const [toast, show] = useDemoToast();
  const set = (id: number, patch: Partial<(typeof users)[number]>) => setUsers((us) => us.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  const list = users.filter(
    (u) =>
      (filter === "all" || (filter === "on" ? u.active : !u.active)) &&
      (!q.trim() || `${u.org} ${u.username}`.toLowerCase().includes(q.trim().toLowerCase())),
  );

  return (
    <AdminPage title="Хэрэглэгчийн эрх" desc="Нэвтрэх эрх, үүрэг, идэвхтэй эсэхийг тохируулна.">
      <Panel
        flush
        title="Хэрэглэгчид"
        desc={`${users.filter((u) => u.active).length} идэвхтэй / ${users.length}`}
      >
        <FilterBar
          search={q}
          onSearch={setQ}
          placeholder="Байгууллага эсвэл нэвтрэх нэрээр хайх"
          searchLabel="Хэрэглэгч хайх"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `Бүгд · ${users.length}` },
            { value: "on", label: `Идэвхтэй · ${users.filter((u) => u.active).length}`, tone: "ok" },
            { value: "off", label: `Идэвхгүй · ${users.filter((u) => !u.active).length}`, tone: "muted" },
          ]}
        />
        {list.length ? (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr>
                  <th className={TH}>Байгууллага</th>
                  <th className={TH}>Нэвтрэх нэр</th>
                  <th className={`${TH} w-44`}>Үүрэг</th>
                  <th className={TH}>Сүүлд</th>
                  <th className={TH}>Идэвхтэй</th>
                  <th className={TH}>
                    <span className="sr-only">Токен</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id} className={TR}>
                    <td className={`${TD} font-medium text-navy`}>{u.org}</td>
                    <td className={`${TD} font-mono text-sm text-ink-muted`}>{u.username}</td>
                    <td className={TD}>
                      <Select
                        aria-label={`${u.username} үүрэг`}
                        value={u.role}
                        onValueChange={(v) => {
                          set(u.id, { role: v as Role });
                          show(`${u.username}: ${ROLE_LABEL[v as Role]}.`);
                        }}
                        options={(Object.keys(ROLE_LABEL) as Role[]).map((r) => ({ value: r, label: ROLE_LABEL[r] }))}
                      />
                    </td>
                    <td className={`${TD} whitespace-nowrap tabular-nums text-ink-muted`}>{u.last}</td>
                    <td className={TD}>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={u.active}
                          label={`${u.username} идэвхтэй`}
                          onChange={(v) => {
                            set(u.id, { active: v });
                            show(`${u.username}: ${v ? "идэвхжүүллээ" : "идэвхгүй боллоо"}.`);
                          }}
                        />
                        <Pill tone={u.active ? "ok" : "muted"}>{u.active ? "Идэвхтэй" : "Идэвхгүй"}</Pill>
                      </div>
                    </td>
                    <td className={`${TD} text-right`}>
                      {u.role === "partner" && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => show(`${u.username}: токены жишээ хуулагдлаа.`)} className="text-royal hover:bg-tint hover:text-royal">
                          <Copy aria-hidden />
                          TOKEN
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Хэрэглэгч олдсонгүй.</Empty>
        )}
      </Panel>
      {toast}
    </AdminPage>
  );
}
