package com.acme.shop

import androidx.compose.material3.MaterialTheme
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.test.ext.junit.runners.AndroidJUnit4
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class CartScreenTest {

  @get:Rule
  val composeRule = createComposeRule()

  private fun setCart() = composeRule.setContent { MaterialTheme { CartScreen() } }

  @Test
  fun showsHeaderItemsAndTotal() {
    setCart()
    composeRule.onNodeWithText("Cart").assertIsDisplayed()
    composeRule.onNodeWithText("Canvas Tote, $14").assertIsDisplayed()
    composeRule.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    composeRule.onNodeWithText("Total: $32").assertIsDisplayed()
  }

  @Test
  fun checkoutIsEnabledWhenCartHasItems() {
    setCart()
    composeRule.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test
  fun removingAnItemUpdatesListAndTotal() {
    setCart()
    composeRule.onNodeWithText("Remove Canvas Tote").performClick()

    composeRule.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    composeRule.onNodeWithText("Remove Canvas Tote").assertDoesNotExist()
    composeRule.onNodeWithText("Steel Bottle, $18").assertIsDisplayed()
    composeRule.onNodeWithText("Total: $18").assertIsDisplayed()
    composeRule.onNodeWithText("Checkout").assertIsEnabled()
  }

  @Test
  fun removingAllItemsZeroesTotalAndDisablesCheckout() {
    setCart()
    composeRule.onNodeWithText("Remove Canvas Tote").performClick()
    composeRule.onNodeWithText("Remove Steel Bottle").performClick()

    composeRule.onNodeWithText("Canvas Tote, $14").assertDoesNotExist()
    composeRule.onNodeWithText("Steel Bottle, $18").assertDoesNotExist()
    composeRule.onNodeWithText("Total: $0").assertIsDisplayed()
    composeRule.onNodeWithText("Checkout").assertIsNotEnabled()
  }
}

/** Smoke test that the real activity launches straight into the cart. */
@RunWith(AndroidJUnit4::class)
class MainActivityCartTest {

  @get:Rule
  val activityRule = createAndroidComposeRule<MainActivity>()

  @Test
  fun launchesIntoCartScreen() {
    activityRule.onNodeWithText("Cart").assertIsDisplayed()
    activityRule.onNodeWithText("Total: $32").assertIsDisplayed()
    activityRule.onNodeWithText("Checkout").assertIsEnabled()
  }
}
