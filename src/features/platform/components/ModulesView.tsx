"use client";

import { useState } from "react";
import { ALWAYS_ON_PAGES, FEATURE_ROLES, featureKey, switchedOffFeatures } from "@/config/featureAccess";
import { NAV } from "@/config/navigation";
import { PAGE_INFO, PAGE_INFO_ROLE } from "@/config/pageInfo";
import { Card, CardHead } from "@/shared/components";
import { useAppStore } from "@/store/AppStore";

/**
 * Feature control (Super Admin).
 *
 * 1. Pick a school.
 * 2. Pick one of three buttons: Parents / Students, Teachers or Admins.
 * 3. That role's features are listed. Each one has a switch.
 *
 * A switch that is off removes the page from that role's menu in that school.
 */
export function ModulesView() {
  const { data, update, notify, log } = useAppStore();
  const [schoolId, setSchoolId] = useState(data.schools[0]?.id ?? 1);
  const [roleIndex, setRoleIndex] = useState(0);

  const school = data.schools.find((s) => s.id === schoolId);
  const switchedOff = switchedOffFeatures(school?.off);
  const chosen = FEATURE_ROLES[roleIndex];

  // The features of the chosen role: every menu page except the ones that cannot be switched off.
  const sections = (NAV[chosen.role] ?? [])
    .map((section) => ({
      title: section.title,
      items: section.items.filter((item) => !ALWAYS_ON_PAGES.includes(item.id)),
    }))
    .filter((section) => section.items.length);

  const allItems = sections.flatMap((section) => section.items);
  const onCount = allItems.filter((item) => !switchedOff.has(featureKey(chosen.role, item.id))).length;

  /** The short description of a page, with the wording for parents where there is one. */
  const describe = (pageId: string) =>
    (chosen.role === "Parent / Student" ? PAGE_INFO_ROLE[`Parent:${pageId}`] : undefined) ??
    PAGE_INFO_ROLE[`${chosen.role}:${pageId}`] ??
    PAGE_INFO[pageId] ??
    "";

  function toggle(pageId: string, label: string) {
    const key = featureKey(chosen.role, pageId);
    const next = new Set(switchedOff);
    const turnedOff = !next.has(key);
    if (turnedOff) next.add(key);
    else next.delete(key);

    update((d) => ({
      schools: d.schools.map((s) => (s.id === schoolId ? { ...s, off: [...next] } : s)),
    }));
    log(`${school?.name}: ${label} ${turnedOff ? "switched off" : "switched on"} for ${chosen.label}`);
    notify("Saved. It applies the next time that school's users open the app.");
  }

  return (
    <Card>
      <CardHead
        title="Feature control"
        sub="Choose what each kind of user can open in a school"
        action={
          <select
            className="select-sm"
            value={schoolId}
            onChange={(e) => setSchoolId(Number(e.target.value))}
            aria-label="School"
          >
            {data.schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        }
      />

      <div className="tabs role-tabs" role="tablist" aria-label="Who the features are for">
        {FEATURE_ROLES.map((item, index) => (
          <button
            key={item.role}
            role="tab"
            aria-selected={roleIndex === index}
            className={roleIndex === index ? "on" : ""}
            onClick={() => setRoleIndex(index)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="feature-summary">
        {chosen.detail} · <b>{onCount}</b> of {allItems.length} features on
      </p>

      {sections.map((section) => (
        <div key={section.title} className="feature-group">
          <h4>{section.title}</h4>
          <div className="mini-list big">
            {section.items.map((item) => {
              const isOn = !switchedOff.has(featureKey(chosen.role, item.id));
              return (
                <div key={item.id}>
                  <span className="notice-ico">
                    <item.icon size={16} />
                  </span>
                  <div className="grow">
                    <b>{item.label}</b>
                    <small>{describe(item.id)}</small>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      role="switch"
                      checked={isOn}
                      onChange={() => toggle(item.id, item.label)}
                      aria-label={`${item.label} for ${chosen.label} in ${school?.name}`}
                    />
                    <i />
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </Card>
  );
}
