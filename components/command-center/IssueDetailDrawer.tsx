"use client";

import type { ReactNode } from "react";
import type { Issue } from "@/types/issue";
import { EmptyState } from "@/components/shared/EmptyState";
import { SemanticTag } from "@/components/shared/SemanticTag";
import { SectionCard } from "@/components/shared/SectionCard";

type IssueDetailDrawerProps = {
  issue?: Issue;
};

export function IssueDetailDrawer({ issue }: IssueDetailDrawerProps) {
  return (
    <SectionCard
      title="问题详情 / 工单详情"
      subtitle="紧接行动工单中心展示当前选中 Issue；状态、截止时间和备注为 Mock 流程演示。"
      sourceType={issue ? "derived" : "future"}
    >
      {issue ? <IssueDetailContent issue={issue} /> : <EmptyState message="请选择左侧行动工单查看详情。" />}
    </SectionCard>
  );
}

function IssueDetailContent({ issue }: { issue: Issue }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
      <div className="space-y-4">
        <div className="ops-card rounded-lg p-4">
          <div className="flex flex-wrap items-center gap-2">
            <SemanticTag kind="category" value="工单编号">{issue.issue_id}</SemanticTag>
            <SemanticTag kind="issueType" value={issue.type}>{issue.type}</SemanticTag>
            <SemanticTag kind="impact" value={issue.impactLevel}>{`影响：${issue.impactLevel}`}</SemanticTag>
            <SemanticTag kind="priority" value={issue.impactLevel}>{`优先级：${issue.impactLevel}`}</SemanticTag>
            <SemanticTag kind="status" value={issue.status}>{`状态：${issue.status}`}</SemanticTag>
          </div>
          <h3 className="mt-4 text-lg font-semibold text-white">{issue.title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-300">{`主题：${issue.topic}；相关评论 ${issue.reviewCount.toLocaleString("zh-CN")} 条；影响用户类型：${issue.impactedSegment}。`}</p>
        </div>

        <DetailBlock title="典型评论">
          <p className="rounded border border-slate-700/60 bg-slate-950/45 p-3 text-slate-300">{issue.representativeReview.content}</p>
        </DetailBlock>

        <DetailBlock title="建议动作">
          <div className="mb-2 flex flex-wrap gap-2">
            <SemanticTag kind="action" value={issue.suggestedAction}>动作建议</SemanticTag>
            {issue.suitableForExternalResponse ? (
              <SemanticTag kind="action" value="解释">适合准备对外回应</SemanticTag>
            ) : (
              <SemanticTag kind="action" value="验证">先内部验证</SemanticTag>
            )}
            {issue.entersVersionReview ? (
              <SemanticTag kind="action" value="进入复盘">进入版本复盘</SemanticTag>
            ) : (
              <SemanticTag kind="status" value="持续观察">暂不进入复盘</SemanticTag>
            )}
          </div>
          <p>{issue.suggestedAction}</p>
        </DetailBlock>
      </div>

      <div className="space-y-4">
        <DetailBlock title="业务风险">
          <div className="flex flex-wrap gap-2">
            <SemanticTag kind="impact" value={issue.riskLevel}>{`风险等级：${issue.riskLevel}`}</SemanticTag>
            <SemanticTag kind="evidence" value={issue.evidenceStrength}>{`证据强度：${issue.evidenceStrength}`}</SemanticTag>
            {issue.riskTags.map((tag) => (
              <SemanticTag key={tag} kind="risk" value={tag}>
                {tag}
              </SemanticTag>
            ))}
            {issue.needsEscalation ? (
              <SemanticTag kind="priority" value="高优先级" active>需要升级</SemanticTag>
            ) : (
              <SemanticTag kind="status" value="持续观察">暂不升级</SemanticTag>
            )}
          </div>
        </DetailBlock>

        <div className="grid gap-3 md:grid-cols-2">
          <DetailBlock title="建议负责人">
            <SemanticTag kind="team" value={issue.owner}>{issue.owner}</SemanticTag>
          </DetailBlock>
          <DetailBlock title="协同团队">
            <div className="flex flex-wrap gap-2">
              {issue.collaborators.length ? (
                issue.collaborators.map((team) => (
                  <SemanticTag key={team} kind="team" value={team}>
                    {team}
                  </SemanticTag>
                ))
              ) : (
                <span>暂无</span>
              )}
            </div>
          </DetailBlock>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <DetailBlock title="截止时间 Mock">
            <SemanticTag kind="source" value="mock">{issue.dueDateMock}</SemanticTag>
          </DetailBlock>
          <DetailBlock title="最后更新时间 Mock">
            <SemanticTag kind="source" value="mock">{issue.lastUpdatedMock}</SemanticTag>
          </DetailBlock>
        </div>

        <DetailBlock title="状态流转记录 Mock">
          <div className="space-y-2">
            {issue.statusLogMock.map((log, index) => (
              <div key={`${log.status}-${index}`} className="rounded border border-purple-300/18 bg-purple-300/8 p-2 text-xs text-slate-300">
                <SemanticTag kind="status" value={log.status}>{log.status}</SemanticTag>
                <span className="ml-2 text-purple-100">{log.time}</span>
                <span>{`：${log.note}`}</span>
              </div>
            ))}
          </div>
        </DetailBlock>

        <DetailBlock title="内部备注 Mock">
          <p>{issue.internalNoteMock}</p>
        </DetailBlock>
      </div>
    </div>
  );
}

function DetailBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="ops-card-muted rounded-lg p-3 text-sm leading-6 text-slate-300">
      <h4 className="mb-2 text-xs font-semibold text-cyan-100">{title}</h4>
      {children}
    </div>
  );
}
