package com.autoclicker.FloatWindow

import com.autoclicker.R
import android.content.Context
import android.graphics.Rect
import android.graphics.drawable.ColorDrawable
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.AdapterView
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.Filter
import android.widget.Filterable
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.PopupWindow
import android.widget.TextView
import android.text.TextUtils
import android.util.TypedValue
import android.graphics.Typeface

class SpinnerPopupAdapter(
    private val context: Context,
    private val taskList: MutableList<Pair<String, String>>
) : BaseAdapter(), Filterable {

    private var originalTaskList: List<Pair<String, String>> = ArrayList(taskList)
    private var filteredTaskList: List<Pair<String, String>> = ArrayList(taskList)
    private val filter = TaskFilter()

    private var popupWindow: PopupWindow? = null
    private var listView: ListView? = null
    private var searchInput: EditText? = null
    private var anchorView: View? = null
    private var spinnerView: android.widget.Spinner? = null
    private var onItemSelectedListener: AdapterView.OnItemClickListener? = null
    private var onSelectionChangedListener: ((String, String) -> Unit)? = null
    private var isPopupShowing = false
    private var widthPercentage = 0.6f
    private var heightPercentage = 0.4f

    fun setSpinner(spinner: android.widget.Spinner) {
        spinnerView = spinner
        updateSpinnerText()
    }

    fun updateSpinnerText() {
        if (selectedTaskId != null && spinnerView != null) {
            val task = originalTaskList.find { it.first == selectedTaskId }
            if (task != null) {
                (spinnerView as? android.widget.TextView)?.text = task.second
            }
        }
    }

    fun setOnItemSelectedListener(listener: AdapterView.OnItemClickListener) {
        onItemSelectedListener = listener
    }

    fun setOnSelectionChangedListener(listener: (String, String) -> Unit) {
        onSelectionChangedListener = listener
    }

    fun showPopup(anchor: View) {
        anchorView = anchor

        if (popupWindow == null) {
            createPopupWindow()
        }

        if (!isPopupShowing) {
            updateListView()
            popupWindow?.showAtLocation(anchor, Gravity.NO_GRAVITY, getPopupX(), getPopupY())
            isPopupShowing = true
        }
    }

    fun hidePopup() {
        if (isPopupShowing && popupWindow != null) {
            popupWindow?.dismiss()
            isPopupShowing = false
        }
    }

    fun isPopupShowing(): Boolean = isPopupShowing

    private fun createPopupWindow() {
        val inflater = LayoutInflater.from(context)
        val popupView = inflater.inflate(R.layout.spinner_dropdown_with_search, null)

        searchInput = popupView.findViewById(R.id.search_input)
        listView = popupView.findViewById(R.id.task_list)

        searchInput?.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filter.filter(s)
            }
            override fun afterTextChanged(s: android.text.Editable?) {}
        })

        listView?.adapter = this
        listView?.onItemClickListener = AdapterView.OnItemClickListener { _, _, position, _ ->
            val task = filteredTaskList[position]
            selectedTaskId = task.first
            onSelectionChangedListener?.invoke(task.first, task.second)
            onItemSelectedListener?.onItemClick(null, listView?.getChildAt(position), position, getItemId(position))
            hidePopup()
        }

        val screenWidth = context.resources.displayMetrics.widthPixels
        val popupWidth = (screenWidth * widthPercentage).toInt()
        val screenHeight = context.resources.displayMetrics.heightPixels
        val popupHeight = (screenHeight * heightPercentage).toInt()

        popupWindow = PopupWindow(
            popupView,
            popupWidth,
            popupHeight,
            true
        ).apply {
            setBackgroundDrawable(ColorDrawable(android.graphics.Color.WHITE))
            elevation = 8f
            isOutsideTouchable = true
            setOnDismissListener {
                isPopupShowing = false
            }
        }
    }

    private fun getPopupX(): Int {
        val anchorLocation = IntArray(2)
        anchorView?.getLocationOnScreen(anchorLocation)
        val screenWidth = context.resources.displayMetrics.widthPixels
        val popupWidth = (screenWidth * widthPercentage).toInt()
        var x = anchorLocation[0]
        if (x + popupWidth > screenWidth) {
            x = screenWidth - popupWidth
        }
        return x
    }

    private fun getPopupY(): Int {
        val anchorLocation = IntArray(2)
        anchorView?.getLocationOnScreen(anchorLocation)
        val screenHeight = context.resources.displayMetrics.heightPixels
        val popupHeight = (screenHeight * heightPercentage).toInt()
        val anchorHeight = anchorView?.height ?: 0
        var y = anchorLocation[1] + anchorHeight // 直接在控件下方显示

        if (y + popupHeight > screenHeight) {
            y = anchorLocation[1] - popupHeight // 上方显示时紧贴控件顶部
        }
        if (y < 0) {
            y = 0
        }

        return y
    }

    private fun updateListView() {
        notifyDataSetChanged()
    }

    override fun getCount(): Int {
        return filteredTaskList.size
    }

    override fun getItem(position: Int): Pair<String, String> {
        return filteredTaskList[position]
    }

    override fun getItemId(position: Int): Long {
        return position.toLong()
    }

    override fun getView(position: Int, convertView: View?, parent: ViewGroup?): View {
        return createItemView(position)
    }

    override fun getDropDownView(position: Int, convertView: View?, parent: ViewGroup?): View {
        return createItemView(position)
    }

    private fun createItemView(position: Int): View {
        val view = LinearLayout(context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(16, 12, 16, 12)
        }

        val textView = TextView(context).apply {
            text = filteredTaskList[position].second
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            typeface = Typeface.DEFAULT
            ellipsize = TextUtils.TruncateAt.MIDDLE
            maxLines = 1
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
        }

        view.addView(textView)
        return view
    }

    override fun getFilter(): Filter {
        return filter
    }

    fun updateTaskList(newTaskList: List<Pair<String, String>>) {
        originalTaskList = ArrayList(newTaskList)
        filteredTaskList = ArrayList(newTaskList)
        searchInput?.text?.clear()
        notifyDataSetChanged()
        updateSpinnerText()
        if (isPopupShowing) {
            updateListView()
        }
    }

    private inner class TaskFilter : Filter() {
        override fun performFiltering(constraint: CharSequence?): FilterResults {
            val results = FilterResults()
            val filteredList = mutableListOf<Pair<String, String>>()

            if (constraint.isNullOrEmpty()) {
                filteredList.addAll(originalTaskList)
            } else {
                val filterPattern = constraint.toString().lowercase().trim()
                for (task in originalTaskList) {
                    if (task.second.lowercase().contains(filterPattern)) {
                        filteredList.add(task)
                    }
                }
            }

            results.values = filteredList
            results.count = filteredList.size
            return results
        }

        override fun publishResults(constraint: CharSequence?, results: FilterResults?) {
            @Suppress("UNCHECKED_CAST")
            filteredTaskList = results?.values as? List<Pair<String, String>> ?: emptyList()
            notifyDataSetChanged()
        }
    }

    companion object {
        var selectedTaskId: String? = null
    }
}