export function Mark() {
  return (
    <img
      className="brandMark"
      src="/bionix.png"
      width="462"
      height="417"
      alt="BIONIX"
    />
  );
}

export function EntryBrand() {
  return (
    <div className="entryBrand">
      <Mark />
      <span>Производственное планирование</span>
    </div>
  );
}
