import { z } from "zod";
import { NotificationChannel, NotificationStatus, NotificationType } from "@/backend/enums/notification.enums";
export const createNotificationSchema = z.object({ customerId: z.coerce.number().int().positive(), channel: z.nativeEnum(NotificationChannel), type: z.nativeEnum(NotificationType), subject: z.string().trim().min(1).max(200), message: z.string().trim().min(1).max(10000), scheduledAt: z.coerce.date().nullable().optional().default(null), idempotencyKey: z.string().trim().min(1).max(180).nullable().optional().default(null), metadata: z.record(z.unknown()).nullable().optional().default(null) });
export const notificationListSchema = z.object({ search: z.string().trim().max(120).optional(), channel: z.nativeEnum(NotificationChannel).optional(), type: z.nativeEnum(NotificationType).optional(), status: z.nativeEnum(NotificationStatus).optional(), page: z.coerce.number().int().positive().default(1), pageSize: z.coerce.number().int().positive().max(100).default(10), sortOrder: z.enum(["asc", "desc"]).default("desc") });
export const fakerNotificationSchema = z.object({ count: z.coerce.number().int().min(10).max(100).default(10) });
export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
export type NotificationListInput = z.infer<typeof notificationListSchema>;
