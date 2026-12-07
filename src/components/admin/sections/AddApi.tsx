"use client";

import { useState } from "react";
import { AdminPage, useDemoToast } from "../kit";
import { ApiEditor, EMPTY_DRAFT } from "./ApiEditor";

/** v1: AddApiTab */
export function AddApi() {
  const [toast, show] = useDemoToast();
  const [round, setRound] = useState(0);
  return (
    <AdminPage title="API нэмэх" desc="Шинэ API, VIEW эсвэл PROC-ийг каталогт бүртгэнэ.">
      <ApiEditor
        key={round}
        initial={EMPTY_DRAFT}
        submitLabel="API бүртгэх"
        onSubmit={(d) => {
          show(`${d.method} ${d.path} бүртгэгдлээ.`);
          setRound((r) => r + 1);
        }}
      />
      {toast}
    </AdminPage>
  );
}
