package com.acme.shop
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.material3.*
import androidx.compose.runtime.*
data class Item(val name: String, val price: Int)
class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) { super.onCreate(savedInstanceState); setContent { MaterialTheme { CartScreen() } } }
}
@Composable fun CartScreen() {
  val items = remember { mutableStateListOf(Item("Canvas Tote", 14), Item("Steel Bottle", 18)) }
  Column {
    Text("Cart")
    items.forEach { item -> Row(item) { items.remove(item) } }
    Text("Total: $" + items.sumOf { it.price })
    Button(onClick = { }, enabled = items.isNotEmpty()) { Text("Checkout") }
  }
}
@Composable fun Row(item: Item, onRemove: () -> Unit) { Column { Text("${item.name}, $${item.price}"); TextButton(onClick = onRemove) { Text("Remove ${item.name}") } } }
