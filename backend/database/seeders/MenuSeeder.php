<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Dish;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $menu = [
            'Entrées' => [
              ['Salade César', 'Poulet grillé, croûtons, parmesan', 3000],
              ['Soupe du jour', 'Soupe maison de saison', 2000],

           ],

            'Plats' => [

             ['Burger maison', 'Bœuf, cheddar, frites', 4500],
             ['Pizza Margherita', 'Tomate, mozzarella, basilic', 5000],

            ],

            'Desserts' => [

               ['Tiramisu', 'Mascarpone et café', 2500],
               ['Fondant au chocolat', 'Coulant, servi chaud', 2500],
               
             ],
        ];

        foreach ($menu as $categoryName => $dishes) {
            $category = Category::firstOrCreate(['name' => $categoryName]);

            foreach ($dishes as [$name, $description, $price]) {
                Dish::updateOrCreate(
                    ['name' => $name, 'category_id' => $category->id],
                    ['description' => $description, 'price' => $price, 'is_available' => true]
                );
            }
        }
    }
}