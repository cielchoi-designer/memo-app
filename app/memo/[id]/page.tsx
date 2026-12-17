import { Suspense } from "react";
import { DetailScreen } from "../../_components/detail-screen";

export default function Page({ params }: PageProps<"/memo/[id]">) {
  return <Suspense>{params.then(({ id }) => <DetailScreen id={id} />)}</Suspense>;
}
