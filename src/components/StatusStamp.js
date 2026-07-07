export default function StatusStamp({ status }) {
  const className =
    status === "published"
      ? "stamp stamp-published"
      : status === "archived"
      ? "stamp stamp-archived"
      : "stamp stamp-draft";

  return <span className={className}>{status}</span>;
}
