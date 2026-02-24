function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function Card({ className, ...props }) {
  return (
    <div
      className={cx("rounded-xl border border-indigo-100 bg-white shadow-sm", className)}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }) {
  return <div className={cx("space-y-1.5 p-6", className)} {...props} />;
}

function CardTitle({ className, ...props }) {
  return <h3 className={cx("text-lg font-semibold leading-none tracking-tight", className)} {...props} />;
}

function CardDescription({ className, ...props }) {
  return <p className={cx("text-sm text-slate-600", className)} {...props} />;
}

function CardContent({ className, ...props }) {
  return <div className={cx("p-6 pt-0", className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardHeader, CardTitle };
