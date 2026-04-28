// import { NextResponse } from "next/server";
// import dbConnect from "@/lib/mongodb";
// import Project from "@/models/project";

// export async function GET(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await dbConnect();
//     const { id } = await params;
//     const project = await Project.findById(id)
//       .populate("client")
//       .populate("product")
//       .populate("lead")
//       .populate("quotation");

//     if (!project) {
//       return NextResponse.json({ error: "Project not found" }, { status: 404 });
//     }

//     return NextResponse.json(project, { status: 200 });
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }

// export async function PUT(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await dbConnect();
//     const { id } = await params;
//     const body = await request.json();

//     // Check if there's a hold to push
//     if (body.newHold) {
//       const project = await Project.findByIdAndUpdate(
//         id,
//         {
//           $push: { holdHistory: body.newHold },
//           $set: { pipelineStatus: "On Hold" }
//         },
//         { new: true }
//       );
//       return NextResponse.json(project, { status: 200 });
//     }

//     // If body contains $push operator (e.g. for completedPayments), handle it directly
//     if (body.$push) {
//       const project = await Project.findByIdAndUpdate(
//         id,
//         { $push: body.$push },
//         { new: true }
//       );
//       if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
//       return NextResponse.json(project, { status: 200 });
//     }

//     // For regular updates, flatten nested objects (like projectRenewal) into dot-notation
//     // so we don't accidentally wipe completedPayments when saving other renewal fields
//     const flatUpdate: Record<string, any> = {};
//     for (const [key, value] of Object.entries(body)) {
//       if (value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
//         for (const [nestedKey, nestedVal] of Object.entries(value as Record<string, any>)) {
//           flatUpdate[`${key}.${nestedKey}`] = nestedVal;
//         }
//       } else {
//         flatUpdate[key] = value;
//       }
//     }

//     const project = await Project.findByIdAndUpdate(id, { $set: flatUpdate }, { new: true });
//     if (!project) {
//       return NextResponse.json({ error: "Project not found" }, { status: 404 });
//     }

//     return NextResponse.json(project, { status: 200 });
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }

// export async function DELETE(
//   request: Request,
//   { params }: { params: Promise<{ id: string }> },
// ) {
//   try {
//     await dbConnect();
//     const { id } = await params;
//     const project = await Project.findByIdAndDelete(id);

//     if (!project) {
//       return NextResponse.json({ error: "Project not found" }, { status: 404 });
//     }

//     return NextResponse.json({ message: "Project deleted successfully" }, { status: 200 });
//   } catch (error: any) {
//     return NextResponse.json({ error: error.message }, { status: 500 });
//   }
// }



import { NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Project from "@/models/project";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const project = await Project.findById(id)
      .populate("client")
      .populate("product")
      .populate("lead")
      .populate("quotation");

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    console.log(body)
    // Fetch current project for comparison and usage
    const currentProject = await Project.findById(id);
    if (!currentProject) return NextResponse.json({ error: "Project not found" }, { status: 404 });

    // ── Handle adding a new remark ──
    if (body.remarkText) {
      const remark = {
        text: body.remarkText,
        createdAt: new Date()
      };
      const project = await Project.findByIdAndUpdate(
        id,
        { $push: { remarks: remark } },
        { new: true }
      );
      return NextResponse.json(project, { status: 200 });
    }

    // Check if there's a hold to push
    if (body.newHold) {
      const remark = {
        text: `Project put on hold. Reason: ${body.newHold.holdReason}`,
        createdAt: new Date()
      };
      const project = await Project.findByIdAndUpdate(
        id,
        {
          $push: {
            holdHistory: body.newHold,
            remarks: remark
          },
          $set: { pipelineStatus: "On Hold" }
        },
        { new: true }
      );
      return NextResponse.json(project, { status: 200 });
    }

    // Handle updating an existing hold entry
    if (body.updateHold) {
      const { index, holdData } = body.updateHold;
      const updateObj: any = { $set: {} };
      updateObj.$set[`holdHistory.${index}`] = holdData;

      // Also add a remark about the update
      const remark = {
        text: `On Hold details updated. New Reason: ${holdData.holdReason}`,
        createdAt: new Date()
      };
      updateObj.$push = { remarks: remark };

      const project = await Project.findByIdAndUpdate(id, updateObj, { new: true });
      return NextResponse.json(project, { status: 200 });
    }

    // If body contains $push operator (e.g. for completedPayments, externalServices, etc.)
    if (body.$push) {
      const project = await Project.findByIdAndUpdate(
        id,
        { $push: body.$push },
        { new: true }
      );
      return NextResponse.json(project, { status: 200 });
    }

    // For regular updates, flatten nested objects and check for status/phase changes
    const flatUpdate: Record<string, any> = {};
    const remarksToPush: any[] = [];

    // Check for Pipeline Status Change
    if (body.pipelineStatus && body.pipelineStatus !== currentProject.pipelineStatus) {
      remarksToPush.push({
        text: `Pipeline status changed from "${currentProject.pipelineStatus}" to "${body.pipelineStatus}"`,
        createdAt: new Date()
      });

      // If moving away from "On Hold", close the active hold entry
      if (currentProject.pipelineStatus === "On Hold" && body.pipelineStatus !== "On Hold") {
        const activeHoldIndex = currentProject.holdHistory.findIndex((h: any) => !h.holdEndDate);
        if (activeHoldIndex !== -1) {
          flatUpdate[`holdHistory.${activeHoldIndex}.holdEndDate`] = new Date();
        }
      }
    }

    // Check for Phase Change (handle various potential keys)
    const phaseOrder = [
      "Initiated",
      "UAT Phase",
      "Deployment Phase",
      "Delivery Phase",
      "Go-Live Phase"
    ];
    const newPhase = body.phase || body["startDetails.phase"] || (body.startDetails?.phase);
    if (newPhase && newPhase !== currentProject.startDetails?.phase) {
      const currIdx = phaseOrder.indexOf(currentProject.startDetails?.phase ?? "");
      const newIdx = phaseOrder.indexOf(newPhase);
      const allowedForward = (currIdx === 0 && newIdx === 1) || // Initiated -> UAT allowed forward by other logic (if needed)
        (currIdx === 1 && newIdx === 2) || // UAT -> Deployment
        (currIdx === 2 && newIdx === 3) || // Deployment -> Delivery
        (currIdx === 3 && newIdx === 4); // Delivery -> Go-Live
      const allowedReverse = (currIdx === 3 && newIdx === 2) || // Delivery -> Deployment
        (currIdx === 2 && newIdx === 1); // Deployment -> UAT
      // Prohibited transitions
      if (currIdx > newIdx && !allowedReverse) {
        return NextResponse.json({ error: `Prohibited phase revert from "${currentProject.startDetails?.phase}" to "${newPhase}"` }, { status: 400 });
      }
      if (newIdx > currIdx && !allowedForward) {
        return NextResponse.json({ error: `Prohibited phase forward from "${currentProject.startDetails?.phase}" to "${newPhase}"` }, { status: 400 });
      }
        // Add remark with direction and reason
        const direction = newIdx > currIdx ? "moved" : "reverted";
        let reasonDetail = "";
        
        // Use user-provided reason if available, otherwise auto-generate
        if (body.phaseChangeReason) {
          reasonDetail = `Reason: ${body.phaseChangeReason}`;
        } else if (direction === "moved") {
          // Use the status change and feedback/remarks as reason
          if (body["uat.uatStatus"]) {
            const feedback = body["uat.feedback"] ? `. Feedback: ${body["uat.feedback"]}` : "";
            reasonDetail = `Reason: UAT status set to "${body["uat.uatStatus"]}"${feedback}`;
          } else if (body["deployment.deploymentStatus"]) {
            const remarks = body["deployment.remarks"] ? `. Remarks: ${body["deployment.remarks"]}` : "";
            reasonDetail = `Reason: Deployment status set to "${body["deployment.deploymentStatus"]}"${remarks}`;
          } else if (body["delivery.deliveryStatus"]) {
            reasonDetail = `Reason: Delivery status set to "${body["delivery.deliveryStatus"]}"`;
          } else if (body["goLive.goLiveDate"]) {
            reasonDetail = `Reason: Project gone live`;
          }
        } else {
          // Revert reason – generic user‑initiated revert, optionally include the status being reset
          if (currIdx === 2 && newIdx === 1) {
            // Deployment -> UAT revert
            const depStatus = currentProject.deployment?.deploymentStatus || "Pending";
            reasonDetail = `Reason: Reverting deployment status "${depStatus}" to Pending`;
          } else if (currIdx === 3 && newIdx === 2) {
            // Delivery -> Deployment revert
            const delStatus = currentProject.delivery?.deliveryStatus || "Pending";
            reasonDetail = `Reason: Reverting delivery status "${delStatus}" to Pending`;
          } else {
            reasonDetail = "Reason: User initiated revert";
          }
        }
        const remarkText = `Project phase ${direction} from "${currentProject.startDetails?.phase}" to "${newPhase}". ${reasonDetail}`;
        remarksToPush.push({ text: remarkText, createdAt: new Date() });
      // If reverse, reset the status of the phase we are leaving
      if (direction === "reverted") {
        if (currIdx === 2 && newIdx === 1) {
          // Deployment -> UAT: reset deployment status
          flatUpdate["deployment.deploymentStatus"] = "Pending";
        }
        if (currIdx === 3 && newIdx === 2) {
          // Delivery -> Deployment: reset delivery status
          flatUpdate["delivery.deliveryStatus"] = "Pending";
        }
      }
    }

    // Flatten body into dot-notation for $set
    for (const [key, value] of Object.entries(body)) {
      if (value !== null && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
        for (const [nestedKey, nestedVal] of Object.entries(value as Record<string, any>)) {
          flatUpdate[`${key}.${nestedKey}`] = nestedVal;
        }
      } else {
        flatUpdate[key] = value;
      }
    }

    const finalUpdate: any = { $set: flatUpdate };
    if (remarksToPush.length > 0) {
      finalUpdate.$push = { remarks: { $each: remarksToPush } };
    }

    const project = await Project.findByIdAndUpdate(id, finalUpdate, { new: true });
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await dbConnect();
    const { id } = await params;
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project deleted successfully" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}