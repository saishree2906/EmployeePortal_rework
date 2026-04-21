// src/pages/portal/leave.tsx
import { useQueryClient } from '@tanstack/react-query';
import { useLeaveRequests } from '../../hooks/useLeave';
import LeaveBalanceWidget   from '../../components/portal/LeaveBalanceWidget';
import LeaveApplicationForm from '../../components/portal/LeaveApplicationForm';
import LeaveHistoryTable    from '../../components/portal/LeaveHistoryTable';
import LeaveCalendar        from '../../components/portal/LeaveCalendar';

export default function LeavePage() {
  const queryClient = useQueryClient();

  // FIX: Fetch data for the calendar to prevent undefined errors [cite: 57, 184]
  const { data: requests, isLoading } = useLeaveRequests();

  const handleLeaveApplied = () => {
    queryClient.invalidateQueries({ queryKey: ['leave'] });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Leave Self-Service</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Apply for leave, view balances, and track your requests
        </p>
      </div>

      {/* Circular balance rings [cite: 53] */}
      <LeaveBalanceWidget />

      {/* Apply form with working-days calc + balance guard [cite: 54, 56] */}
      <LeaveApplicationForm onSuccess={handleLeaveApplied} />

      {/* Sortable history table with cancel button [cite: 57, 58] */}
      <LeaveHistoryTable />

      {/* FIX: Render calendar with fetched data  */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-gray-700">Leave Calendar</h2>
        {isLoading ? (
          <div className="h-64 bg-gray-100 animate-pulse rounded-2xl border border-gray-200" />
        ) : (
          <LeaveCalendar leaveRequests={requests} />
        )}
      </div>
    </div>
  );
}