import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FileText, Activity, Clock, Upload, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);

    const navigate = useNavigate();
    const dispatch = useDispatch();

    return (
        <div className="space-y-6">

            {/* Welcome */}
            <div className="bg-white rounded-xl p-6 border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-800">
                    Good day, {user?.name?.split(' ')[0]}! 👋
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                    Manage your health records and track your vitals
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <Card className="border border-gray-100 shadow-none">
                    <CardContent className="flex items-center gap-4 pt-6">
                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                            <FileText size={20} className="text-blue-600" />
                        </div>
                        <div>
                            {/* Real data */}
                            <p className="text-2xl font-semibold text-gray-800">
                                {0}
                            </p>
                            <p className="text-sm text-gray-500">Total Reports</p>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border border-gray-100 shadow-none">
                    <CardContent className="flex items-center gap-4 pt-6">
                        <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                            <Activity size={20} className="text-green-600" />
                        </div>
                        <div>
                            {/* Real data */}
                            <p className="text-2xl font-semibold text-gray-800">
                                {0}
                            </p>
                            <p className="text-sm text-gray-500">Vitals Logged</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                    onClick={() => navigate('/reports/upload')}
                    className="bg-white border border-gray-100 rounded-xl p-6
                             flex items-center gap-4 cursor-pointer
                             hover:border-blue-200 hover:bg-blue-50 transition-colors"
                >
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Upload size={20} className="text-blue-600" />
                    </div>
                    <div>
                        <p className="font-medium text-gray-800">Upload Report</p>
                        <p className="text-sm text-gray-500">Upload your medical reports</p>
                    </div>
                </div>

                <div
                    onClick={() => navigate('/vitals/add')}
                    className="bg-white border border-gray-100 rounded-xl p-6
                             flex items-center gap-4 cursor-pointer
                             hover:border-green-200 hover:bg-green-50 transition-colors"
                >
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                        <Plus size={20} className="text-green-600" />
                    </div>
                    <div>
                        <p className="font-medium text-gray-800">Add Vitals</p>
                        <p className="text-sm text-gray-500">Log your BP, Sugar, Weight</p>
                    </div>
                </div>
            </div>

            {/* Recent Reports */}
            <Card className="border border-gray-100 shadow-none">
                <CardHeader>
                    <CardTitle className="text-base font-semibold text-gray-800">
                        Recent Reports
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <h1>Nothing to load</h1>
                </CardContent>
            </Card>

        </div>
    );
};

export default Dashboard;