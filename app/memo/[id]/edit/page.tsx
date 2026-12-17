import { Suspense } from "react";
import { EditScreen } from "../../../_components/edit-screen";

export default function Page({ params }: PageProps<"/memo/[id]/edit">) {
  return <Suspense>{params.then(({ id }) => <EditScreen id={id} />)}</Suspense>;
}
