import { NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Quotation from '@/models/quotation';
import Project from '@/models/project';
import Lead from '@/models/lead';

/**
 * Helper: divide annual amount by payment schedule cycle
 */
const getCycleAmount = (amount: number, schedule: string) => {
  if (!amount || amount <= 0) return amount || 0;
  switch (schedule) {
    case 'Monthly': return Math.round(amount / 12);
    case 'Quarterly': return Math.round(amount / 4);
    case 'Annually':
    case 'Yearly':
    case 'One Time':
    default: return amount;
  }
};

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const monthParam = searchParams.get('month');
    const yearParam = searchParams.get('year');

    if (!monthParam || !yearParam) {
      return NextResponse.json({ error: 'Missing month or year' }, { status: 400 });
    }

    const currentMonth = parseInt(monthParam);
    const currentYear = parseInt(yearParam);

    const startOfMonth = new Date(currentYear, currentMonth, 1);
    const endOfMonth = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);

    const calendarEvents: any[] = [];

    // ------------------------------------------------------------
    // 1. Quotation Follow-ups
    // ------------------------------------------------------------
    const allQuotes = await Quotation.find({
      quotationStatus: { $in: ['Sent', 'Follow-up', 'Approved'] }
    }).populate('client', 'companyName clientName').lean();

    allQuotes.forEach((q: any) => {
      const clientName = q.client?.companyName || q.client?.clientName || 'Unknown';
      const projectTitle = q.productReference || 'Quotation';
      
      if (q.followUps && q.followUps.length > 0) {
        q.followUps.forEach((fu: any, idx: number) => {
          if (fu.nextFollowUpDate && String(fu.outcome).toLowerCase() === 'pending') {
            const dueDate = new Date(fu.nextFollowUpDate);
            if (dueDate >= startOfMonth && dueDate <= endOfMonth) {
              calendarEvents.push({
                id: `fu-quote-${q._id}-${fu._id || idx}`,
                date: dueDate.toISOString(),
                type: 'followup',
                title: `FU: ${clientName}`,
                projectTitle: projectTitle,
                clientName: clientName,
                value: q.commercial,
                refId: q._id,
                parentType: 'Quotation'
              });
            }
          }
        });
      } else {
        // Fallback: No follow‑ups yet → default to quotationDate + 5 days
        const dueDate = new Date(q.quotationDate || q.createdAt);
        dueDate.setDate(dueDate.getDate() + 5);
        if (dueDate >= startOfMonth && dueDate <= endOfMonth) {
          calendarEvents.push({
            id: `fu-quote-initial-${q._id}`,
            date: dueDate.toISOString(),
            type: 'followup',
            title: `FU: ${clientName}`,
            projectTitle: projectTitle,
            clientName: clientName,
            value: q.commercial,
            refId: q._id,
            parentType: 'Quotation'
          });
        }
      }
    });

    // ------------------------------------------------------------
    // 2. Lead Follow-ups
    // ------------------------------------------------------------
    const allLeads = await Lead.find({
      leadStatus: { $in: ['New', 'In Progress'] }
    }).populate('clientReference', 'companyName clientName').lean();

    allLeads.forEach((l: any) => {
      const clientName = l.clientReference?.companyName || l.clientReference?.clientName || 'Unknown';
      const projectTitle = l.productReference || 'Lead';

      if (l.followUps && l.followUps.length > 0) {
        l.followUps.forEach((fu: any, idx: number) => {
          if (fu.nextFollowUpDate && String(fu.outcome).toLowerCase() === 'pending') {
            const dueDate = new Date(fu.nextFollowUpDate);
            if (dueDate >= startOfMonth && dueDate <= endOfMonth) {
              calendarEvents.push({
                id: `fu-lead-${l._id}-${fu._id || idx}`,
                date: dueDate.toISOString(),
                type: 'followup',
                title: `FU: ${clientName}`,
                projectTitle: projectTitle,
                clientName: clientName,
                value: 0,
                refId: l._id,
                parentType: 'Lead'
              });
            }
          }
        });
      } else {
        const dueDate = new Date(l.inquiryDate || l.createdAt);
        dueDate.setDate(dueDate.getDate() + 5);
        if (dueDate >= startOfMonth && dueDate <= endOfMonth) {
          calendarEvents.push({
            id: `fu-lead-initial-${l._id}`,
            date: dueDate.toISOString(),
            type: 'followup',
            title: `FU: ${clientName}`,
            projectTitle: projectTitle,
            clientName: clientName,
            value: 0,
            refId: l._id,
            parentType: 'Lead'
          });
        }
      }
    });

    // ------------------------------------------------------------
    // 3. Project Follow-ups
    // ------------------------------------------------------------
    const activeProjectsFollowUp = await Project.find({
      "followUps.0": { $exists: true }
    }).populate('client', 'companyName clientName').lean();

    activeProjectsFollowUp.forEach((p: any) => {
      const clientName = p.client?.companyName || p.client?.clientName || 'Unknown';
      const projectTitle = p.projectName || 'Project';

      p.followUps.forEach((fu: any) => {
        if (fu.nextFollowUpDate && fu.outcome === 'Pending') {
          const dueDate = new Date(fu.nextFollowUpDate);
          if (dueDate >= startOfMonth && dueDate <= endOfMonth) {
            calendarEvents.push({
              id: `fu-project-${p._id}-${fu._id}`,
              date: dueDate.toISOString(),
              type: 'followup',
              title: `FU: ${clientName}`,
              projectTitle: projectTitle,
              clientName: clientName,
              value: 0,
              refId: p._id,
              parentType: 'Project'
            });
          }
        }
      });
    });

    // ------------------------------------------------------------
    // 3. Service Billings (External Services) & Project Renewals
    // ------------------------------------------------------------
    const activeProjects = await Project.find({})
      .populate('client', 'companyName clientName')
      .lean();

    activeProjects.forEach((p: any) => {
      // --- External Services Billings ---
      if (p.externalServices && p.externalServices.length > 0) {
        p.externalServices.forEach((svc: any) => {
          if (svc.billingStatus === 'Received' && svc.paymentTerms === 'One Time') return;

          let nextBilling: Date | null = null;
          const anchorRaw = svc.cycleAnchorDate || svc.inquiryDate || p.createdAt;
          const anchorDate = new Date(anchorRaw);

          if (svc.paymentTerms === 'One Time') {
            let target = svc.reminder?.customDate ? new Date(svc.reminder.customDate) : anchorDate;
            if (target >= startOfMonth && target <= endOfMonth) {
              nextBilling = target;
            }
          } else {
            nextBilling = new Date(anchorDate);
            let isValidOccurrence = false;
            const mDiff = (currentYear - anchorDate.getFullYear()) * 12 + (currentMonth - anchorDate.getMonth());

            if (mDiff >= 0 && mDiff < 12) {
              if (svc.paymentTerms === 'Monthly') {
                isValidOccurrence = true;
                nextBilling.setFullYear(currentYear);
                nextBilling.setMonth(currentMonth);
              } else if (svc.paymentTerms === 'Quarterly') {
                if (mDiff % 3 === 0) {
                  isValidOccurrence = true;
                  nextBilling.setFullYear(currentYear);
                  nextBilling.setMonth(currentMonth);
                }
              } else if (svc.paymentTerms === 'Annually' || svc.paymentTerms === 'Yearly') {
                if (mDiff === 0) {
                  isValidOccurrence = true;
                  nextBilling.setFullYear(currentYear);
                }
              }
            }

            if (!isValidOccurrence) {
              nextBilling = null;
            } else {
              if (nextBilling?.getMonth() !== currentMonth) {
                nextBilling = new Date(currentYear, currentMonth + 1, 0);
              }
            }
          }

          if (nextBilling) {
            const isPaid = (svc.paymentHistory || []).some((ph: any) =>
              new Date(ph.cycleDate).getTime() === nextBilling!.getTime()
            );
            calendarEvents.push({
              id: `svc-${p._id}-${svc._id}-${currentMonth}`,
              date: nextBilling.toISOString(),
              type: 'billing',
              title: `${p.projectName} - Service Billing: ${svc.serviceName}`,
              clientName: p.client?.companyName || p.client?.clientName || 'Unknown',
              value: getCycleAmount(svc.amount, svc.paymentTerms),
              schedule: svc.paymentTerms,
              refId: p.projectId,
              isPaid,
              projectId: p._id.toString(),
              serviceId: svc._id.toString()
            });
          }
        });
      }

      // --- Project Go‑live Renewals ---
      const goLive = p.goLive;
      if (goLive?.goLiveDate && goLive?.paymentSchedule) {
        const anchorDate = new Date(goLive.goLiveDate);
        let nextBilling: Date | null = null;

        if (goLive.paymentSchedule === 'One Time') {
          if (anchorDate >= startOfMonth && anchorDate <= endOfMonth) {
            nextBilling = anchorDate;
          }
        } else {
          nextBilling = new Date(anchorDate);
          let isValidOccurrence = false;
          const mDiff = (currentYear - anchorDate.getFullYear()) * 12 + (currentMonth - anchorDate.getMonth());

          if (mDiff >= 0 && mDiff < 12) {
            if (goLive.paymentSchedule === 'Monthly') {
              isValidOccurrence = true;
              nextBilling.setFullYear(currentYear);
              nextBilling.setMonth(currentMonth);
            } else if (goLive.paymentSchedule === 'Quarterly') {
              if (mDiff % 3 === 0) {
                isValidOccurrence = true;
                nextBilling.setFullYear(currentYear);
                nextBilling.setMonth(currentMonth);
              }
            } else if (goLive.paymentSchedule === 'Annually' || goLive.paymentSchedule === 'Yearly') {
              if (mDiff % 12 === 0) {
                isValidOccurrence = true;
                nextBilling.setFullYear(currentYear);
              }
            }
          }

          if (!isValidOccurrence) {
            nextBilling = null;
          } else if (nextBilling?.getMonth() !== currentMonth) {
            nextBilling = new Date(currentYear, currentMonth + 1, 0);
          }
        }

        if (nextBilling) {
          const isPaid = (goLive.paymentHistory || []).some((ph: any) =>
            new Date(ph.cycleDate).getTime() === nextBilling!.getTime()
          );
          calendarEvents.push({
            id: `renewal-${p._id}-${currentMonth}`,
            date: nextBilling.toISOString(),
            type: 'renewal',
            title: `Project Billing: ${p.projectName}`,
            clientName: p.client?.companyName || p.client?.clientName || 'Unknown',
            value: getCycleAmount(p.startDetails?.costing || 0, goLive.paymentSchedule),
            schedule: goLive.paymentSchedule,
            refId: p.projectId,
            isPaid,
            projectId: p._id.toString(),
            serviceId: null
          });
        }
      }
    });

    return NextResponse.json({ calendarEvents });
  } catch (error: any) {
    console.error('Calendar API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}