import express, { Request, Response } from 'express';
import holidayService from '../services/holidayService';

const router = express.Router();

// Helper function to format dates safely
const formatDate = (date: Date | string): string => {
  if (typeof date === 'string') {
    return date;
  }
  return date.toISOString().split('T')[0];
};

// Description: Get my holidays
// Endpoint: GET /api/holidays/my
// Request: {}
// Response: { holidays: Holiday[], balance: number }
router.get('/my', async (req: Request, res: Response) => {
  try {
    const userId = '1';

    console.log(`Fetching holidays for user: ${userId}`);

    const holidays = await holidayService.getEmployeeHolidays(userId);
    const balance = await holidayService.getEmployeeHolidayBalance(userId);

    res.status(200).json({ holidays, balance });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error fetching user holidays:', err.message, err.stack);
    res.status(500).json({ message: err.message || 'Failed to fetch holidays' });
  }
});

// Description: Get all holidays
// Endpoint: GET /api/holidays
// Request: { status?: string, employeeId?: string }
// Response: { holidays: Holiday[] }
router.get('/', async (req: Request, res: Response) => {
  try {
    const { status, employeeId } = req.query;

    console.log(`Fetching holidays with filters - status: ${status || 'all'}, employeeId: ${employeeId || 'all'}`);

    const holidays = await holidayService.getAllHolidays({
      status: status as 'Pending' | 'Approved' | 'Rejected' | undefined,
      employeeId: employeeId as string | undefined,
    });

    // Populate employee data for response
    const populatedHolidays = await Promise.all(
      holidays.map(async (holiday) => {
        const employee = holiday.employeeId as unknown as { _id: string; name: string; email: string; department: string };
        return {
          _id: holiday._id,
          employeeId: employee._id,
          employeeName: employee.name,
          department: employee.department,
          startDate: formatDate(holiday.startDate),
          endDate: formatDate(holiday.endDate),
          days: holiday.days,
          notes: holiday.notes,
          status: holiday.status,
          createdAt: formatDate(holiday.createdAt),
        };
      })
    );

    res.status(200).json({ holidays: populatedHolidays });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error fetching holidays:', err.message, err.stack);
    res.status(500).json({ message: err.message || 'Failed to fetch holidays' });
  }
});

// Description: Request holiday
// Endpoint: POST /api/holidays
// Request: { employeeId: string, startDate: string, endDate: string, notes?: string }
// Response: { holiday: Holiday, message: string }
router.post('/', async (req: Request, res: Response) => {
  try {
    const { employeeId, startDate, endDate, notes } = req.body;

    if (!employeeId) {
      return res.status(400).json({ message: 'Employee ID is required' });
    }

    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }

    console.log(`Creating holiday request for employee: ${employeeId}, dates: ${startDate} to ${endDate}`);

    const holiday = await holidayService.requestHoliday({
      employeeId,
      startDate,
      endDate,
      notes,
    });

    const employee = { email: 'admin@rostermate.com', name: 'Admin User' };
    const holidayResponse = {
      _id: holiday._id,
      employeeId: holiday.employeeId.toString(),
      employeeName: employee.name,
      department: 'Developer',
      startDate: formatDate(holiday.startDate),
      endDate: formatDate(holiday.endDate),
      days: holiday.days,
      notes: holiday.notes,
      status: holiday.status,
      createdAt: formatDate(holiday.createdAt),
    };

    console.log(`Holiday request created successfully: ${holiday._id}`);

    res.status(201).json({
      holiday: holidayResponse,
      message: 'Holiday request submitted successfully',
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error creating holiday request:', err.message, err.stack);
    res.status(400).json({ message: err.message || 'Failed to create holiday request' });
  }
});

// Description: Approve holiday
// Endpoint: PUT /api/holidays/:id/approve
// Request: {}
// Response: { holiday: Holiday, message: string }
router.put('/:id/approve', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    console.log(`Approving holiday request: ${id}`);

    const holiday = await holidayService.approveHoliday(id);

    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }

    const employee = holiday.employeeId as unknown as { _id: string; name: string; email: string; department: string };
    const holidayResponse = {
      _id: holiday._id,
      employeeId: employee._id,
      employeeName: employee.name,
      department: employee.department,
      startDate: formatDate(holiday.startDate),
      endDate: formatDate(holiday.endDate),
      days: holiday.days,
      notes: holiday.notes,
      status: holiday.status,
      createdAt: formatDate(holiday.createdAt),
    };

    res.status(200).json({
      holiday: holidayResponse,
      message: 'Holiday approved successfully',
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error approving holiday:', err.message, err.stack);
    res.status(400).json({ message: err.message || 'Failed to approve holiday' });
  }
});

// Description: Reject holiday
// Endpoint: PUT /api/holidays/:id/reject
// Request: {}
// Response: { holiday: Holiday, message: string }
router.put('/:id/reject', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    console.log(`Rejecting holiday request: ${id}`);

    const holiday = await holidayService.rejectHoliday(id);

    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }

    const employee = holiday.employeeId as unknown as { _id: string; name: string; email: string; department: string };
    const holidayResponse = {
      _id: holiday._id,
      employeeId: employee._id,
      employeeName: employee.name,
      department: employee.department,
      startDate: formatDate(holiday.startDate),
      endDate: formatDate(holiday.endDate),
      days: holiday.days,
      notes: holiday.notes,
      status: holiday.status,
      createdAt: formatDate(holiday.createdAt),
    };

    console.log(`Holiday rejected: ${id}`);

    res.status(200).json({
      holiday: holidayResponse,
      message: 'Holiday rejected',
    });
  } catch (error: unknown) {
    const err = error as Error;
    console.error('Error rejecting holiday:', err.message, err.stack);
    res.status(400).json({ message: err.message || 'Failed to reject holiday' });
  }
});

export default router;
