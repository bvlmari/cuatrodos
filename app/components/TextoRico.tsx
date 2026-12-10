import { Fragment } from "react";

// "**negritas**" y saltos de renglón (\n) dentro de un texto
export default function TextoRico({ t }: { t: string }) {
  return (
    <>
      {t.split("\n").map((renglon, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {renglon
            .split("**")
            .map((p, j) =>
              j % 2 ? <b key={j}>{p}</b> : <Fragment key={j}>{p}</Fragment>,
            )}
        </Fragment>
      ))}
    </>
  );
}
