// import mongoose, { Document, Model, Schema } from 'mongoose';

// export type BillingStatus = 'Working On' | 'Invoice Generated' | 'Given to Client' | 'Under Process';
// export type PaymentStatus = 'Awaiting Billing' | 'Invoiced' | 'Payment Receiving' | 'Payment Received';

// export interface IPaymentRecord {
//   cycleDate: Date;
//   collectedAt: Date;
//   amount: number;
//   collectedBy: string;
// }

// export interface IReminderTracking {
//   lastWaSentBillingDate?: Date;
//   lastWaSentDate?: Date;
//   lastEmailSentBillingDate?: Date;
//   lastEmailSentDate?: Date;
// }

// export interface IProject extends Document {
//   projectId: string;
//   projectName: string;
//   lead: mongoose.Types.ObjectId;
//   quotation: mongoose.Types.ObjectId;
//   client: mongoose.Types.ObjectId;
//   product: string;
//   priority: 'Normal' | 'High';
//   pipelineStatus: 'Active' | 'On Hold' | 'Closed';
//   billingStatus: BillingStatus;
//   paymentStatus: PaymentStatus;

//   startDetails: {
//     phase: string;
//     requirement: string;
//     projectScopeDescription: string;
//     reportType: 'Overview' | 'Detailed';
//     costing: number;
//     assignedPerson: string;
//     startDate: Date;
//     endDate: Date;
//     advancePayment: number;
//     paymentTerms: string;
//   };

//   projectRenewal: {
//     renewalTimeline: '1 year' | '2 year' | '3 year' | 'Custom';
//     paymentTerms: 'One-Time' | 'Monthly' | 'Quarterly' | 'Yearly';
//     advancePayment?: number;
//     costBreakdown?: Array<{ label: string; amount: number }>;
//     completedPayments?: Array<{ label: string; amount: number; dateCollected: Date }>;
//   };

//   holdHistory: Array<{
//     holdReason: string;
//     holdStartDate: Date;
//     holdEndDate: Date;
//   }>;

//   uat: {
//     uatStatus: 'Pending' | 'Approved' | 'Rejected';
//     feedback: string;
//     uatDate: Date;
//   };

//   deployment: {
//     deploymentDate: Date;
//     deploymentStatus: 'Pending' | 'Success' | 'Failed';
//     remarks: string;
//   };

//   delivery: {
//     deliveryDate: Date;
//     deliveryStatus: 'Pending' | 'Delivered' | 'Partial';
//   };

//   goLive: {
//     goLiveDate: Date;
//     renewalReminder: IReminderTracking;
//     paymentHistory: IPaymentRecord[];
//   };

//   termination: {
//     exitType: 'Terminate' | 'Discontinue' | 'Cancelled';
//     stage: string;
//     dateTime: Date;
//     reason: string;
//   };

//   externalServices: IExternalService[];

//   deadlineAlert: {
//     lastWaSentDate?: Date;
//     lastEmailSentDate?: Date;
//   };

//   notes?: string;
//   createdBy?: mongoose.Types.ObjectId;
//   updatedBy?: mongoose.Types.ObjectId;
//   createdAt: Date;
//   updatedAt: Date;
// }

// export interface IExternalService {
//   serviceName: string;
//   inquiryDate: Date;
//   deliveryDate: Date;
//   amount: number;
//   billingStatus: BillingStatus;
//   paymentStatus: PaymentStatus;
//   statusDate: Date;
//   cycleAnchorDate: Date;
//   paymentTimeline: string;
//   paymentTerms: 'Monthly' | 'Quarterly' | 'Annually' | 'One Time';
//   reminder: {
//     enabled: boolean;
//     notifyBefore: string;
//     customDate?: Date;
//   } & IReminderTracking;
//   paymentHistory: IPaymentRecord[];
// }

// export interface IProjectModel extends Model<IProject> {
//   getProjectOptions(): Record<string, string[]>;
// }

// const ReminderTrackingSchema = {
//   lastWaSentBillingDate: Date,
//   lastWaSentDate: Date,
//   lastEmailSentBillingDate: Date,
//   lastEmailSentDate: Date
// };

// const PaymentHistorySchema = [{
//   cycleDate: { type: Date, required: true },
//   collectedAt: { type: Date, default: Date.now },
//   amount: { type: Number, default: 0 },
//   collectedBy: { type: String, default: '' }
// }];

// const ProjectSchema = new Schema<IProject, IProjectModel>({
//   projectId: { type: String, unique: true, index: true },
//   projectName: { type: String, required: true, trim: true, index: true },
//   lead: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
//   quotation: { type: Schema.Types.ObjectId, ref: 'Quotation' },
//   client: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
//   product: { type: String, required: true },

//   priority: {
//     type: String,
//     enum: ['Normal', 'High'],
//     default: 'Normal',
//     index: true
//   },
//   pipelineStatus: {
//     type: String,
//     enum: ['Active', 'On Hold', 'Closed'],
//     default: 'Active',
//     index: true
//   },

//   billingStatus: {
//     type: String,
//     enum: ['Working On', 'Invoice Generated', 'Given to Client', 'Under Process'],
//     default: 'Working On',
//     index: true
//   },
//   paymentStatus: {
//     type: String,
//     enum: ['Awaiting Billing', 'Invoiced', 'Payment Receiving', 'Payment Received'],
//     default: 'Awaiting Billing',
//     index: true
//   },

//   startDetails: {
//     phase: { type: String, default: 'Initiated' },
//     requirement: String,
//     projectScopeDescription: String,
//     reportType: { type: String, enum: ['Overview', 'Detailed'], default: 'Overview' },
//     costing: Number,
//     assignedPerson: String,
//     startDate: Date,
//     endDate: Date,
//     advancePayment: { type: Number, default: 0 },
//     paymentTerms: { type: String, default: '' }
//   },

//   projectRenewal: {
//     renewalTimeline: {
//       type: String,
//       enum: ['1 year', '2 year', '3 year', 'Custom'],
//       default: '1 year',
//     },
//     paymentTerms: {
//       type: String,
//       enum: ['One-Time', 'Monthly', 'Quarterly', 'Yearly'],
//       default: 'Yearly',
//     },
//     advancePayment: { type: Number, default: 0 },
//     costBreakdown: [{ label: String, amount: Number }],
//     completedPayments: [{ label: String, amount: Number, dateCollected: Date }]
//   },

//   holdHistory: [{
//     holdReason: String,
//     holdStartDate: Date,
//     holdEndDate: Date
//   }],

//   uat: {
//     uatStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
//     feedback: String,
//     uatDate: Date
//   },

//   deployment: {
//     deploymentDate: Date,
//     deploymentStatus: { type: String, enum: ['Pending', 'Success', 'Failed'], default: 'Pending' },
//     remarks: String
//   },

//   delivery: {
//     deliveryDate: Date,
//     deliveryStatus: { type: String, enum: ['Pending', 'Delivered', 'Partial'], default: 'Pending' }
//   },

//   goLive: {
//     goLiveDate: Date,
//     renewalReminder: ReminderTrackingSchema,
//     paymentHistory: PaymentHistorySchema
//   },

//   termination: {
//     exitType: { type: String, enum: ['Terminate', 'Discontinue', 'Cancelled'] },
//     stage: String,
//     dateTime: Date,
//     reason: String
//   },

//   deadlineAlert: ReminderTrackingSchema,

//   externalServices: [{
//     serviceName: { type: String, required: true },
//     inquiryDate: Date,
//     deliveryDate: Date,
//     amount: { type: Number, default: 0 },

//     billingStatus: {
//       type: String,
//       enum: ['Working On', 'Invoice Generated', 'Given to Client', 'Under Process'],
//       default: 'Working On'
//     },
//     paymentStatus: {
//       type: String,
//       enum: ['Awaiting Billing', 'Invoiced', 'Payment Receiving', 'Payment Received'],
//       default: 'Awaiting Billing'
//     },

//     statusDate: Date,
//     cycleAnchorDate: Date,
//     paymentTimeline: String,

//     paymentTerms: {
//       type: String,
//       enum: ['Monthly', 'Quarterly', 'Annually', 'One Time'],
//       default: 'Monthly'
//     },

//     reminder: {
//       enabled: { type: Boolean, default: true },
//       notifyBefore: { type: String, default: '3 days before' },
//       customDate: Date,
//       ...ReminderTrackingSchema
//     },

//     paymentHistory: PaymentHistorySchema
//   }],

//   notes: { type: String, trim: true },
//   createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
//   updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }

// }, {
//   timestamps: true,
//   toJSON: { virtuals: true },
//   toObject: { virtuals: true }
// });

// ProjectSchema.index({ client: 1, pipelineStatus: 1 });
// ProjectSchema.index({ billingStatus: 1, paymentStatus: 1 });
// ProjectSchema.index({ 'externalServices.billingStatus': 1 });
// ProjectSchema.index({ 'externalServices.paymentStatus': 1 });

// ProjectSchema.statics.getProjectOptions = function (): Record<string, string[]> {
//   return {
//     priority: (this.schema.path('priority') as any).enumValues,
//     pipelineStatus: (this.schema.path('pipelineStatus') as any).enumValues,
//     reportType: (this.schema.path('startDetails.reportType') as any).enumValues,
//     uatStatus: (this.schema.path('uat.uatStatus') as any).enumValues,
//     deploymentStatus: (this.schema.path('deployment.deploymentStatus') as any).enumValues,
//     deliveryStatus: (this.schema.path('delivery.deliveryStatus') as any).enumValues,
//     paymentSchedule: (this.schema.path('goLive.paymentSchedule') as any).enumValues,
//     exitType: (this.schema.path('termination.exitType') as any).enumValues,
//     billingStatus: (this.schema.path('billingStatus') as any).enumValues,
//     paymentStatus: (this.schema.path('paymentStatus') as any).enumValues,
//     externalBillingStatus: (this.schema.path('externalServices.billingStatus') as any).enumValues,
//     externalPaymentStatus: (this.schema.path('externalServices.paymentStatus') as any).enumValues,
//     paymentTerms: (this.schema.path('externalServices.paymentTerms') as any).enumValues
//   };
// };

// ProjectSchema.methods.hasPendingExternalPayments = function (): boolean {
//   return this.externalServices.some(
//     (svc: IExternalService) => svc.paymentStatus !== 'Payment Received'
//   );
// };

// ProjectSchema.methods.getExternalServicesTotal = function (): number {
//   return this.externalServices.reduce(
//     (sum: number, svc: IExternalService) => sum + (svc.amount || 0),
//     0
//   );
// };

// export default mongoose.models.Project as IProjectModel ||
//   mongoose.model<IProject, IProjectModel>('Project', ProjectSchema);

import mongoose, { Document, Model, Schema } from 'mongoose';

export type BillingStatus = 'Working On' | 'Invoice Generated' | 'Given to Client' | 'Under Process';
export type PaymentStatus = 'Awaiting Billing' | 'Invoiced' | 'Payment Receiving' | 'Payment Received';

export interface IPaymentRecord {
  cycleDate: Date;
  collectedAt: Date;
  amount: number;
  collectedBy: string;
}

export interface IReminderTracking {
  lastWaSentBillingDate?: Date;
  lastWaSentDate?: Date;
  lastEmailSentBillingDate?: Date;
  lastEmailSentDate?: Date;
}

export interface IRemark {
  text: string;
  createdAt: Date;
}

export interface IProject extends Document {
  projectId: string;
  projectName: string;
  lead: mongoose.Types.ObjectId;
  quotation: mongoose.Types.ObjectId;
  client: mongoose.Types.ObjectId;
  product: string;
  priority: 'Normal' | 'High';
  pipelineStatus: 'Active' | 'On Hold' | 'Closed';
  billingStatus: BillingStatus;
  paymentStatus: PaymentStatus;

  startDetails: {
    phase: string;
    requirement: string;
    projectScopeDescription: string;
    reportType: 'Overview' | 'Detailed';
    costing: number;
    assignedPerson: string;
    startDate: Date;
    endDate: Date;
    advancePayment: number;
    paymentTerms: string;
  };

  projectRenewal: {
    renewalTimeline: '1 year' | '2 year' | '3 year' | 'Custom';
    paymentTerms: 'One-Time' | 'Monthly' | 'Quarterly' | 'Yearly';
    advancePayment?: number;
    costBreakdown?: Array<{ label: string; amount: number }>;
    completedPayments?: Array<{ label: string; amount: number; dateCollected: Date }>;
  };

  holdHistory: Array<{
    holdReason: string;
    holdStartDate: Date;
    holdEndDate: Date;
  }>;

  uat: {
    uatStatus: 'Pending' | 'Approved' | 'Rejected';
    feedback: string;
    uatDate: Date;
  };

  deployment: {
    deploymentDate: Date;
    deploymentStatus: 'Pending' | 'Success' | 'Failed';
    remarks: string;
  };

  delivery: {
    deliveryDate: Date;
    deliveryStatus: 'Pending' | 'Delivered' | 'Partial';
  };

  goLive: {
    goLiveDate: Date;
    renewalReminder: IReminderTracking;
    paymentHistory: IPaymentRecord[];
  };

  termination: {
    exitType: 'Terminate' | 'Discontinue' | 'Cancelled';
    stage: string;
    dateTime: Date;
    reason: string;
  };

  externalServices: IExternalService[];

  deadlineAlert: {
    lastWaSentDate?: Date;
    lastEmailSentDate?: Date;
  };

  remarks: IRemark[];          // 👈 NEW

  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IExternalService {
  serviceName: string;
  inquiryDate: Date;
  deliveryDate: Date;
  amount: number;
  billingStatus: BillingStatus;
  paymentStatus: PaymentStatus;
  statusDate: Date;
  cycleAnchorDate: Date;
  paymentTimeline: string;
  paymentTerms: 'Monthly' | 'Quarterly' | 'Annually' | 'One Time';
  reminder: {
    enabled: boolean;
    notifyBefore: string;
    customDate?: Date;
  } & IReminderTracking;
  paymentHistory: IPaymentRecord[];
}

export interface IProjectModel extends Model<IProject> {
  getProjectOptions(): Record<string, string[]>;
}

const ReminderTrackingSchema = {
  lastWaSentBillingDate: Date,
  lastWaSentDate: Date,
  lastEmailSentBillingDate: Date,
  lastEmailSentDate: Date
};

const PaymentHistorySchema = [{
  cycleDate: { type: Date, required: true },
  collectedAt: { type: Date, default: Date.now },
  amount: { type: Number, default: 0 },
  collectedBy: { type: String, default: '' }
}];

const RemarkSchema = new Schema<IRemark>({
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });   // we can keep _id false to avoid separate IDs for subdocs

const ProjectSchema = new Schema<IProject, IProjectModel>({
  projectId: { type: String, unique: true, index: true },
  projectName: { type: String, required: true, trim: true, index: true },
  lead: { type: Schema.Types.ObjectId, ref: 'Lead', index: true },
  quotation: { type: Schema.Types.ObjectId, ref: 'Quotation' },
  client: { type: Schema.Types.ObjectId, ref: 'Client', required: true, index: true },
  product: { type: String, required: true },

  priority: {
    type: String,
    enum: ['Normal', 'High'],
    default: 'Normal',
    index: true
  },
  pipelineStatus: {
    type: String,
    enum: ['Active', 'On Hold', 'Closed'],
    default: 'Active',
    index: true
  },

  billingStatus: {
    type: String,
    enum: ['Working On', 'Invoice Generated', 'Given to Client', 'Under Process'],
    default: 'Working On',
    index: true
  },
  paymentStatus: {
    type: String,
    enum: ['Awaiting Billing', 'Invoiced', 'Payment Receiving', 'Payment Received'],
    default: 'Awaiting Billing',
    index: true
  },

  startDetails: {
    phase: { type: String, default: 'Initiated' },
    requirement: String,
    projectScopeDescription: String,
    reportType: { type: String, enum: ['Overview', 'Detailed'], default: 'Overview' },
    costing: Number,
    assignedPerson: String,
    startDate: Date,
    endDate: Date,
    advancePayment: { type: Number, default: 0 },
    paymentTerms: { type: String, default: '' }
  },

  projectRenewal: {
    renewalTimeline: {
      type: String,
      enum: ['1 year', '2 year', '3 year', 'Custom'],
      default: '1 year',
    },
    paymentTerms: {
      type: String,
      enum: ['One-Time', 'Monthly', 'Quarterly', 'Yearly'],
      default: 'Yearly',
    },
    advancePayment: { type: Number, default: 0 },
    costBreakdown: [{ label: String, amount: Number }],
    completedPayments: [{ label: String, amount: Number, dateCollected: Date }]
  },

  holdHistory: [{
    holdReason: String,
    holdStartDate: Date,
    holdEndDate: Date
  }],

  uat: {
    uatStatus: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    feedback: String,
    uatDate: Date
  },

  deployment: {
    deploymentDate: Date,
    deploymentStatus: { type: String, enum: ['Pending', 'Success', 'Failed'], default: 'Pending' },
    remarks: String
  },

  delivery: {
    deliveryDate: Date,
    deliveryStatus: { type: String, enum: ['Pending', 'Delivered', 'Partial'], default: 'Pending' }
  },

  goLive: {
    goLiveDate: Date,
    renewalReminder: ReminderTrackingSchema,
    paymentHistory: PaymentHistorySchema
  },

  termination: {
    exitType: { type: String, enum: ['Terminate', 'Discontinue', 'Cancelled'] },
    stage: String,
    dateTime: Date,
    reason: String
  },

  deadlineAlert: ReminderTrackingSchema,

  externalServices: [{
    serviceName: { type: String, required: true },
    inquiryDate: Date,
    deliveryDate: Date,
    amount: { type: Number, default: 0 },

    billingStatus: {
      type: String,
      enum: ['Working On', 'Invoice Generated', 'Given to Client', 'Under Process'],
      default: 'Working On'
    },
    paymentStatus: {
      type: String,
      enum: ['Awaiting Billing', 'Invoiced', 'Payment Receiving', 'Payment Received'],
      default: 'Awaiting Billing'
    },

    statusDate: Date,
    cycleAnchorDate: Date,
    paymentTimeline: String,

    paymentTerms: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Annually', 'One Time'],
      default: 'Monthly'
    },

    reminder: {
      enabled: { type: Boolean, default: true },
      notifyBefore: { type: String, default: '3 days before' },
      customDate: Date,
      ...ReminderTrackingSchema
    },

    paymentHistory: PaymentHistorySchema
  }],

  remarks: [RemarkSchema],     // 👈 NEW

  notes: { type: String, trim: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' }

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

ProjectSchema.index({ client: 1, pipelineStatus: 1 });
ProjectSchema.index({ billingStatus: 1, paymentStatus: 1 });
ProjectSchema.index({ 'externalServices.billingStatus': 1 });
ProjectSchema.index({ 'externalServices.paymentStatus': 1 });

ProjectSchema.statics.getProjectOptions = function (): Record<string, string[]> {
  return {
    priority: (this.schema.path('priority') as any).enumValues,
    pipelineStatus: (this.schema.path('pipelineStatus') as any).enumValues,
    reportType: (this.schema.path('startDetails.reportType') as any).enumValues,
    uatStatus: (this.schema.path('uat.uatStatus') as any).enumValues,
    deploymentStatus: (this.schema.path('deployment.deploymentStatus') as any).enumValues,
    deliveryStatus: (this.schema.path('delivery.deliveryStatus') as any).enumValues,
    paymentSchedule: (this.schema.path('goLive.paymentSchedule') as any).enumValues, // be careful: this path might not exist
    exitType: (this.schema.path('termination.exitType') as any).enumValues,
    billingStatus: (this.schema.path('billingStatus') as any).enumValues,
    paymentStatus: (this.schema.path('paymentStatus') as any).enumValues,
    externalBillingStatus: (this.schema.path('externalServices.billingStatus') as any).enumValues,
    externalPaymentStatus: (this.schema.path('externalServices.paymentStatus') as any).enumValues,
    paymentTerms: (this.schema.path('externalServices.paymentTerms') as any).enumValues
  };
};

ProjectSchema.methods.hasPendingExternalPayments = function (): boolean {
  return this.externalServices.some(
    (svc: IExternalService) => svc.paymentStatus !== 'Payment Received'
  );
};

ProjectSchema.methods.getExternalServicesTotal = function (): number {
  return this.externalServices.reduce(
    (sum: number, svc: IExternalService) => sum + (svc.amount || 0),
    0
  );
};

export default mongoose.models.Project as IProjectModel ||
  mongoose.model<IProject, IProjectModel>('Project', ProjectSchema);