import type { ComponentType } from "react";
import { Access } from "./Access";
import { AddApi } from "./AddApi";
import { ApiStatus } from "./ApiStatus";
import { EditApi } from "./EditApi";
import { Groups } from "./Groups";
import { Issues } from "./Issues";
import { MoveApis } from "./MoveApis";
import { News } from "./News";
import { Reports } from "./Reports";
import { Systems } from "./Systems";
import { UserRoles } from "./UserRoles";
import { Xyp } from "./Xyp";

/** slug → screen, one per entry in ADMIN_SECTIONS */
export const SECTION_SCREENS: Record<string, ComponentType> = {
  systems: Systems,
  groups: Groups,
  "add-api": AddApi,
  "edit-api": EditApi,
  "move-apis": MoveApis,
  "api-status": ApiStatus,
  access: Access,
  "user-roles": UserRoles,
  news: News,
  issues: Issues,
  reports: Reports,
  xyp: Xyp,
};
