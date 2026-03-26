import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditLog extends Document {
    userId?: mongoose.Types.ObjectId;
    eventType: 'security' | 'auth_attempt';
    eventData: {
        ipAddress?: string;
        userAgent?: string;
        [key: string]: any;
    };
    severity: 'info' | 'warning' | 'error' | 'critical';
    message: string;
    createdAt: Date;
}

const AuditLogSchema: Schema = new Schema(
    {
        userId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            index: true,
        },
        eventType: {
            type: String,
            enum: ['security', 'auth_attempt'],
            required: true,
            index: true,
        },
        eventData: {
            type: Schema.Types.Mixed,
            default: {},
        },
        severity: {
            type: String,
            enum: ['info', 'warning', 'error', 'critical'],
            default: 'info',
            index: true,
        },
        message: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ eventType: 1, createdAt: -1 });

const AuditLog = mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

class AuditLogService {
    /**
     * Log security event
     */
    async logSecurityEvent(event: {
        userId?: string;
        violation: string;
        severity: 'info' | 'warning' | 'error' | 'critical';
    }): Promise<void> {
        await AuditLog.create({
            userId: event.userId,
            eventType: 'security',
            eventData: {
                violation: event.violation,
            },
            severity: event.severity,
            message: `Security event: ${event.violation}`,
        });

        if (event.severity === 'critical') {
            console.error(`🚨 CRITICAL SECURITY ALERT: ${event.violation}`);
        }
    }

    /**
     * Log authentication attempt
     */
    async logAuthAttempt(userId: string | undefined, identifier: string, success: boolean, message: string, ip?: string): Promise<void> {
        await AuditLog.create({
            userId,
            eventType: 'auth_attempt',
            eventData: {
                identifier: this.maskData(identifier),
                success,
                ipAddress: ip,
            },
            severity: success ? 'info' : 'warning',
            message: `Auth attempt: ${message}`,
        });
    }

    private maskData(data: string): string {
        if (!data) return data;
        if (data.includes('@')) {
            const [user, domain] = data.split('@');
            return `${user.substring(0, 2)}***@${domain}`;
        }
        return `${data.substring(0, 2)}***`;
    }

    async getAuditLogs(filters: any): Promise<IAuditLog[]> {
        const query: any = {};
        if (filters.userId) query.userId = filters.userId;
        if (filters.eventType) query.eventType = filters.eventType;
        if (filters.severity) query.severity = filters.severity;
        
        return await AuditLog.find(query)
            .sort({ createdAt: -1 })
            .limit(filters.limit || 100);
    }
}

export default new AuditLogService();
export { AuditLog };
