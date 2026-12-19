import { useState, type MouseEvent } from "react";
import { Menu, MenuItem } from "@mui/material";
import { LockKeyhole, LockKeyholeOpen } from "lucide-react";
import type { Job } from "./jobMove";

export type JobLocks = {
  only: boolean;
  allowed: (job: Job) => boolean;
  apply: (jobs: Job[], lock: boolean) => void;
  context: (event: MouseEvent<HTMLButtonElement>, job: Job) => void;
};

export function LockMark() {
  return <LockKeyhole className="jobLockMark" size={13} aria-hidden="true" />;
}

export function AssignmentLock({ job, locks }: { job: Job; locks: JobLocks }) {
  if (!locks.allowed(job)) return null;
  const label = job.locked ? "Снять закрепление" : "Закрепить";
  return (
    <button
      type="button"
      className="assignmentLock"
      title={
        job.locked
          ? "Разрешить автоматическое планирование"
          : "Сохранить станок и время при пересчёте"
      }
      aria-label={
        label +
        " · " +
        job.order_id +
        " · " +
        job.machine_id +
        " · " +
        job.start.slice(0, 16).replace("T", " ")
      }
      onClick={() => locks.apply([job], !job.locked)}
    >
      {job.locked ? <LockKeyholeOpen /> : <LockKeyhole />}
      {label}
    </button>
  );
}

/** Для смешанной группы каждое действие меняет только партии с противоположным статусом. */
export function LockActions({
  jobs,
  apply,
  menu = false,
}: {
  jobs: Job[];
  apply: JobLocks["apply"];
  menu?: boolean;
}) {
  return (
    <>
      {[true, false].map((lock) => {
        const targets = jobs.filter((j) => j.locked !== lock);
        if (!targets.length) return null;
        const label = lock ? "Закрепить" : "Снять закрепление";
        const content = (
          <>
            {lock ? <LockKeyhole /> : <LockKeyholeOpen />}
            {label}
            {jobs.length > 1 ? " (" + targets.length + ")" : ""}
          </>
        );
        const click = () => apply(targets, lock);
        return menu ? (
          <MenuItem key={label} onClick={click}>
            {content}
          </MenuItem>
        ) : (
          <button className="lockAction" key={label} onClick={click}>
            {content}
          </button>
        );
      })}
    </>
  );
}

export function useLockMenu(
  selected: Job[],
  allowed: JobLocks["allowed"],
  apply: JobLocks["apply"],
) {
  const [menu, set] = useState<{ jobs: Job[]; left: number; top: number }>();
  function context(event: MouseEvent<HTMLButtonElement>, job: Job) {
    if (!allowed(job)) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const keyboard = !event.clientX && !event.clientY;
    set({
      jobs: selected.includes(job) ? selected : [job],
      left: keyboard ? rect.left : event.clientX,
      top: keyboard ? rect.bottom : event.clientY,
    });
  }
  const close = () => set(undefined);
  const popup = menu && (
    <Menu
      open
      onClose={close}
      anchorReference="anchorPosition"
      anchorPosition={{ left: menu.left, top: menu.top }}
      className="jobContext"
    >
      <li className="lockMenuTitle" role="presentation">
        {menu.jobs.length === 1
          ? menu.jobs[0].order_id + " · " + menu.jobs[0].machine_id
          : "Выбрано заданий: " + menu.jobs.length}
      </li>
      <LockActions
        jobs={menu.jobs}
        menu
        apply={(targets, value) => {
          close();
          apply(targets, value);
        }}
      />
    </Menu>
  );
  return { context, popup };
}
