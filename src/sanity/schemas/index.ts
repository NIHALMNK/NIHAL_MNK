import { achievement, education, skillGroup } from "./misc";
import { experience, stat } from "./experience";
import { media } from "./media";
import { post } from "./post";
import { project } from "./project";
import { service } from "./service";
import { siteSettings } from "./siteSettings";

export const schemaTypes = [media, siteSettings, service, project, experience, stat, skillGroup, achievement, education, post];

/** Singletons: one document each, with a fixed ID. */
export const SINGLETONS = { siteSettings: "siteSettings" } as const;
