package com.acme.shop

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class CartScreenTest {
  @get:Rule val compose = createComposeRule()

  private fun showCart() = compose.setContent { MaterialTheme { CartScreen() } }

  @Test fun showsCartItemsWithPrices() {
    showCart()

    compose.onNodeWithText("Cart").assertIsDisplayed()
    compose.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
    compose.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
  }

  @Test fun showsTotalOfAllItems() {
    showCart()

    compose.onNodeWithText("Total: $32").assertIsDisplayed()
  }

  @Test fun checkoutIsEnabledWhenCartHasItems() {
    showCart()

    compose.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test fun removingSecondItemRemovesOnlyThatItem() {
    showCart()

    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Steel Bottle, $18").assertDoesNotExist()
    compose.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
  }

  @Test fun removingAnItemUpdatesTotal() {
    showCart()

    compose.onNodeWithText("Remove Steel Bottle").performClick()

    compose.onNodeWithText("Total: $14").assertIsDisplayed()
  }

  @Test fun emptyCartShowsZeroTotalAndDisablesCheckout() {
    showCart()

    compose.onNodeWithText("Remove Steel Bottle").performClick()
    compose.onNodeWithText("Remove Canvas Tote").performClick()

    compose.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    compose.onNodeWithText("Total: $0").assertIsDisplayed()
    compose.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}
