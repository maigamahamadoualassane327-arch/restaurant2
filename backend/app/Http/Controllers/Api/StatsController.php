<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    public function index()
    {
        // Seules les commandes livrées comptent dans le chiffre d'affaires
        $delivered = fn () => DB::table('orders')->where('status', 'completed');

        $byDay = $delivered()
            ->where('created_at', '>=', now()->subDays(13)->startOfDay())
            ->selectRaw('DATE(created_at) as period, COUNT(*) as orders, SUM(total_amount) as revenue')
            ->groupBy('period')
            ->orderBy('period')
            ->get();

        $byMonth = $delivered()
            ->where('created_at', '>=', now()->subMonths(5)->startOfMonth())
            ->selectRaw("DATE_FORMAT(created_at, '%Y-%m') as period, COUNT(*) as orders, SUM(total_amount) as revenue")
            ->groupBy('period')
            ->orderBy('period')
            ->get();

        $topDishes = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('dishes', 'dishes.id', '=', 'order_items.dish_id')
            ->where('orders.status', 'completed')
            ->selectRaw('dishes.name as name, SUM(order_items.quantity) as quantity, SUM(order_items.quantity * order_items.unit_price) as revenue')
            ->groupBy('dishes.id', 'dishes.name')
            ->orderByDesc('quantity')
            ->limit(5)
            ->get();

        return response()->json([
            'revenue_total' => (float) $delivered()->sum('total_amount'),
            'orders_completed' => $delivered()->count(),
            'orders_in_progress' => DB::table('orders')->whereIn('status', ['pending', 'preparing', 'ready'])->count(),
            'orders_cancelled' => DB::table('orders')->where('status', 'cancelled')->count(),
            'by_day' => $byDay,
            'by_month' => $byMonth,
            'top_dishes' => $topDishes,
        ]);
    }
}
