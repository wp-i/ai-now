"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, RotateCcw, Table2 } from "lucide-react";
import { Dialog } from "../WorkActions";

const shops = [
  ["海棠", 86, 126], ["榆林", 130, 156], ["松园", 68, 119], ["桥北", 95, 92],
];
const difference = ([, before, after]) => after - before;
const winner = shops.reduce((best, row) => difference(row) > difference(best) ? row : best);
const instruction = "在这个窗口中，点击「开始计时」，找出本周比上周新增订单数最多的门店。选中门店，填入新增数量，点击「核对答案」，然后停下。";

function TableChallenge({ close }) {
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState("");
  const startTime = useRef(0);
  const first = useRef(null);
  const outcome = useRef(null);
  const restart = useRef(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(instruction);
      setCopied("已复制");
    } catch {
      setCopied("请选取上方指令复制");
    }
  }
  function start() {
    startTime.current = performance.now();
    setStarted(true);
    requestAnimationFrame(() => first.current?.focus());
  }
  function check(event) {
    event.preventDefault();
    if (!started || result) return;
    const data = new FormData(event.currentTarget);
    const correct = data.get("shop") === winner[0] && Number(data.get("increase")) === difference(winner);
    setResult({ correct, seconds: ((performance.now() - startTime.current) / 1000).toFixed(1) });
    requestAnimationFrame(() => outcome.current?.focus());
  }
  return <Dialog title="读表自测" className="trial-dialog" onClose={close}>
    <h2>读表自测</h2>
    <p>准备好再开始，计时后才显示四家门店的模拟订单。可以自己做，也可以复制指令交给已开启的 Skydive。答案和用时只保留在此窗口。</p>
    <div className="trial-prompt">
      <p>{instruction}</p>
      <button type="button" onClick={copy}><Copy size={15} />复制指令</button>
      <span role="status">{copied}</span>
    </div>
    {started && <table aria-label="门店订单数">
      <thead><tr><th scope="col">门店</th><th scope="col">上周订单</th><th scope="col">本周订单</th></tr></thead>
      <tbody>{shops.map(([shop, before, after]) =>
        <tr key={shop}><th scope="row">{shop}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
    </table>}
    {!started ? <button type="button" className="trial-primary" ref={restart} onClick={start}>开始计时</button> :
      <form onSubmit={check}>
        <div className="trial-fields">
          <label>门店<select name="shop" required defaultValue="" ref={first} disabled={!!result}>
            <option value="" disabled>选择门店</option>
            {shops.map(([name]) => <option key={name}>{name}</option>)}
          </select></label>
          <label>新增数量<input name="increase" type="number" inputMode="numeric" step="1" min="0"
            disabled={!!result} required /></label>
        </div>
        {!result && <button className="trial-primary" type="submit">核对答案</button>}
      </form>}
    {result && <>
      <p className="trial-result" role="status" tabIndex={-1} ref={outcome}>
        {result.correct ? "核对正确" : "未答对"} · 本次用时 {result.seconds} 秒。{winner[0]}新增 {difference(winner)} 单，增量最大。
        本页不识别操作者，计时包含操作与等待。
      </p>
      <button type="button" className="trial-primary" onClick={() => {
        setStarted(false); setResult(null);
        requestAnimationFrame(() => restart.current?.focus());
      }}>
        <RotateCcw size={16} />重新练习
      </button>
    </>}
  </Dialog>;
}

export default function DesktopTrial({ trial }) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const current = trial.tasks[selected];
  const longest = Math.max(...trial.tasks.map(task => task.seconds));
  return <div className="desktop-trial">
    <div className="trial-chart" role="group" aria-label="按任务查看计时记录">
      {trial.tasks.map(({ label, seconds }, i) => <button key={label} type="button"
        aria-pressed={selected === i} onClick={() => setSelected(i)}>
        <span>{label}</span><i aria-hidden="true"><b style={{ width: seconds / longest * 100 + "%" }} /></i>
        <span>约 {seconds} 秒</span>
      </button>)}
    </div>
    <div className="trial-readout" aria-live="polite" aria-atomic="true">
      <strong><Check size={15} />{current.result}</strong>
      <small>{current.timing ?? "从按下回车到文件最后一次保存。"}</small>
    </div>
    <button type="button" className="start-trial" aria-haspopup="dialog" onClick={() => setOpen(true)}>
      <Table2 size={17} />试做一道读表题<ArrowUpRight size={16} />
    </button>
    {open && <TableChallenge close={() => setOpen(false)} />}
  </div>;
}
