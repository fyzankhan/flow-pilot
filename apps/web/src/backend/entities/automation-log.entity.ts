import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";
import { AutomationStatus, AutomationTriggerType } from "@/backend/enums/automation.enums";
@Entity({ name: "automation_logs" })
@Index("UQ_automation_logs_workflow_execution", ["workflowId", "executionId"], { unique: true })
@Index("IDX_automation_logs_workflow_name", ["workflowName"])
@Index("IDX_automation_logs_status", ["status"])
@Index("IDX_automation_logs_started_at", ["startedAt"])
export class AutomationLog {
  @PrimaryGeneratedColumn({ type: "integer" }) id!: number;
  @Column({ name: "workflow_name", type: "varchar", length: 200 }) workflowName!: string;
  @Column({ name: "workflow_id", type: "varchar", length: 160 }) workflowId!: string;
  @Column({ name: "execution_id", type: "varchar", length: 160 }) executionId!: string;
  @Column({ name: "trigger_type", type: "enum", enum: AutomationTriggerType }) triggerType!: AutomationTriggerType;
  @Column({ type: "enum", enum: AutomationStatus, default: AutomationStatus.RUNNING }) status!: AutomationStatus;
  @Column({ name: "input_data", type: "jsonb", nullable: true, default: () => "'{}'::jsonb" }) inputData!: Record<string, unknown> | null;
  @Column({ name: "output_data", type: "jsonb", nullable: true, default: () => "'{}'::jsonb" }) outputData!: Record<string, unknown> | null;
  @Column({ name: "error_message", type: "text", nullable: true }) errorMessage!: string | null;
  @Column({ name: "started_at", type: "timestamptz" }) startedAt!: Date;
  @Column({ name: "completed_at", type: "timestamptz", nullable: true }) completedAt!: Date | null;
  @Column({ name: "duration_ms", type: "integer", nullable: true }) durationMs!: number | null;
  @CreateDateColumn({ name: "created_at", type: "timestamptz" }) createdAt!: Date;
}
